<?php

namespace App\Http\Middleware;

use App\Models\Tenant;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class ResolveTenant
{
    public function handle(Request $request, Closure $next): Response
    {
        $slug = $this->extractSlug($request);

        if (! $slug) {
            return $next($request);
        }

        $tenant = Tenant::where('slug', $slug)->first();

        if (! $tenant) {
            return response()->json(['message' => 'Workspace not found.'], 404);
        }

        // Bind tenant to the request and app container
        $request->attributes->set('tenant', $tenant);
        app()->instance('tenant', $tenant);

        // Activate RLS for this connection
        DB::statement("SET app.tenant_id = '{$tenant->id}'");

        return $next($request);
    }

    private function extractSlug(Request $request): ?string
    {
        // 1. Explicit header (used by frontend on non-subdomain pages like /login)
        if ($slug = $request->header('X-Tenant-Slug')) {
            return $slug;
        }

        // 2. Subdomain: acme.worknest.app → acme
        $host = $request->getHost();
        $parts = explode('.', $host);
        $rootParts = explode('.', parse_url(config('app.url'), PHP_URL_HOST) ?? 'localhost');

        if (count($parts) > count($rootParts)) {
            return $parts[0];
        }

        return null;
    }
}
