<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\WelcomeMail;
use App\Models\Employee;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'company_name'          => 'required|string|min:2|max:100',
            'slug'                  => 'required|string|min:2|max:63|regex:/^[a-z0-9-]+$/|unique:tenants,slug',
            'first_name'            => 'required|string|max:50',
            'last_name'             => 'required|string|max:50',
            'email'                 => 'required|email|max:100',
            'password'              => ['required', 'confirmed', Password::min(8)],
        ]);

        return DB::transaction(function () use ($data) {
            $tenant = Tenant::create([
                'name'          => $data['company_name'],
                'slug'          => $data['slug'],
                'plan'          => 'trial',
                'trial_ends_at' => now()->addDays((int) config('app.trial_days', 14)),
            ]);

            // Set RLS context for subsequent inserts
            DB::statement("SET app.tenant_id = '{$tenant->id}'");

            $user = User::create([
                'tenant_id' => $tenant->id,
                'email'     => $data['email'],
                'password'  => Hash::make($data['password']),
                'role'      => 'admin',
            ]);

            $employee = Employee::create([
                'tenant_id'  => $tenant->id,
                'user_id'    => $user->id,
                'first_name' => $data['first_name'],
                'last_name'  => $data['last_name'],
            ]);

            Mail::to($user->email)->queue(new WelcomeMail($tenant, $employee));

            $token = $user->createToken('api')->plainTextToken;

            return response()->json([
                'token' => $token,
                'user'  => $this->formatUser($user, $tenant, $employee),
            ], 201);
        });
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $tenant = app('tenant');

        if (! $tenant) {
            return response()->json(['message' => 'Workspace not found.'], 404);
        }

        $user = User::where('tenant_id', $tenant->id)
            ->where('email', $data['email'])
            ->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Invalid credentials.'], 401);
        }

        $user->tokens()->delete();
        $token = $user->createToken('api')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => $this->formatUser($user, $tenant, $user->employee),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out.']);
    }

    public function me(Request $request): JsonResponse
    {
        $user   = $request->user()->load('employee.department', 'tenant');
        $tenant = $user->tenant;

        return response()->json($this->formatUser($user, $tenant, $user->employee));
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $data = $request->validate([
            'first_name' => 'required|string|max:50',
            'last_name'  => 'required|string|max:50',
            'job_title'  => 'nullable|string|max:100',
        ]);

        $user     = $request->user();
        $employee = $user->employee;

        if (! $employee) {
            return response()->json(['message' => 'No employee profile found.'], 404);
        }

        $employee->update($data);

        $user->load('employee.department', 'tenant');

        return response()->json($this->formatUser($user, $user->tenant, $user->employee));
    }

    public function changePassword(Request $request): JsonResponse
    {
        $request->validate([
            'current_password' => 'required|string',
            'password'         => ['required', 'confirmed', Password::min(8)],
        ]);

        $user = $request->user();

        if (! Hash::check($request->current_password, $user->password)) {
            return response()->json(['message' => 'Current password is incorrect.'], 422);
        }

        $user->update(['password' => Hash::make($request->password)]);

        return response()->json(['message' => 'Password updated.']);
    }

    private function formatUser(User $user, Tenant $tenant, ?Employee $employee): array
    {
        return [
            'id'       => $user->id,
            'email'    => $user->email,
            'role'     => $user->role,
            'tenant'   => [
                'id'            => $tenant->id,
                'name'          => $tenant->name,
                'slug'          => $tenant->slug,
                'plan'          => $tenant->plan,
                'trial_ends_at' => $tenant->trial_ends_at?->toISOString(),
            ],
            'employee' => $employee ? [
                'id'         => $employee->id,
                'first_name' => $employee->first_name,
                'last_name'  => $employee->last_name,
                'full_name'  => $employee->full_name,
                'job_title'  => $employee->job_title,
                'department' => $employee->department ? [
                    'id'   => $employee->department->id,
                    'name' => $employee->department->name,
                ] : null,
            ] : null,
        ];
    }
}
