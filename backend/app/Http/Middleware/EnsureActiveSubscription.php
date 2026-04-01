<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveSubscription
{
    public function handle(Request $request, Closure $next): Response
    {
        $tenant = app('tenant');

        if ($tenant && ! $tenant->hasActiveSubscription()) {
            return response()->json([
                'message' => 'Your trial has expired. Please upgrade to continue.',
                'upgrade_required' => true,
            ], 402);
        }

        return $next($request);
    }
}
