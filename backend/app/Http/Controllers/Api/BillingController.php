<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Stripe\Checkout\Session;
use Stripe\Customer;
use Stripe\Stripe;
use Stripe\Webhook;

class BillingController extends Controller
{
    public function __construct()
    {
        Stripe::setApiKey(config('services.stripe.secret'));
    }

    public function checkout(Request $request): JsonResponse
    {
        $request->validate([
            'price_id' => 'required|string',
        ]);

        $tenant   = app('tenant');
        $user     = $request->user();
        $frontend = config('app.frontend_url', 'http://localhost:3000');

        // Create or reuse Stripe customer
        if (! $tenant->stripe_customer_id) {
            $customer = Customer::create([
                'email'    => $user->email,
                'metadata' => ['tenant_id' => $tenant->id, 'tenant_slug' => $tenant->slug],
            ]);
            $tenant->update(['stripe_customer_id' => $customer->id]);
        }

        $session = Session::create([
            'customer'            => $tenant->stripe_customer_id,
            'payment_method_types' => ['card'],
            'line_items'          => [['price' => $request->price_id, 'quantity' => 1]],
            'mode'                => 'subscription',
            'success_url'         => "{$frontend}/billing/success?session_id={CHECKOUT_SESSION_ID}",
            'cancel_url'          => "{$frontend}/billing/cancelled",
            'metadata'            => ['tenant_id' => $tenant->id],
        ]);

        return response()->json(['url' => $session->url]);
    }

    public function portal(Request $request): JsonResponse
    {
        $tenant   = app('tenant');
        $frontend = config('app.frontend_url', 'http://localhost:3000');

        if (! $tenant->stripe_customer_id) {
            return response()->json(['message' => 'No billing account found.'], 404);
        }

        $session = \Stripe\BillingPortal\Session::create([
            'customer'   => $tenant->stripe_customer_id,
            'return_url' => "{$frontend}/settings",
        ]);

        return response()->json(['url' => $session->url]);
    }

    public function webhook(Request $request): JsonResponse
    {
        $payload   = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');

        try {
            $event = Webhook::constructEvent($payload, $sigHeader, config('services.stripe.webhook_secret'));
        } catch (\Exception $e) {
            return response()->json(['message' => 'Webhook error.'], 400);
        }

        match ($event->type) {
            'customer.subscription.created',
            'customer.subscription.updated' => $this->handleSubscriptionUpdated($event->data->object),
            'customer.subscription.deleted' => $this->handleSubscriptionDeleted($event->data->object),
            default                          => null,
        };

        return response()->json(['received' => true]);
    }

    private function handleSubscriptionUpdated(object $subscription): void
    {
        $tenant = \App\Models\Tenant::where('stripe_customer_id', $subscription->customer)->first();
        if (! $tenant) return;

        $plan = $this->mapPriceIdToPlan($subscription->items->data[0]->price->id ?? '');

        $tenant->update([
            'plan'                    => $plan,
            'stripe_subscription_id'  => $subscription->id,
        ]);
    }

    private function handleSubscriptionDeleted(object $subscription): void
    {
        $tenant = \App\Models\Tenant::where('stripe_customer_id', $subscription->customer)->first();
        if (! $tenant) return;

        $tenant->update(['plan' => 'trial', 'stripe_subscription_id' => null]);
    }

    private function mapPriceIdToPlan(string $priceId): string
    {
        $map = [
            config('services.stripe.price_starter') => 'starter',
            config('services.stripe.price_growth')  => 'growth',
        ];

        return $map[$priceId] ?? 'starter';
    }
}
