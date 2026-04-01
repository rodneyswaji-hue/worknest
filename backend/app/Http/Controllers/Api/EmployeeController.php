<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\EmployeeInviteMail;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class EmployeeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $tenant = app('tenant');

        $employees = Employee::where('tenant_id', $tenant->id)
            ->with(['user', 'department'])
            ->paginate(50);

        return response()->json([
            'data' => $employees->map(fn ($e) => $this->format($e)),
            'meta' => [
                'current_page' => $employees->currentPage(),
                'last_page'    => $employees->lastPage(),
                'per_page'     => $employees->perPage(),
                'total'        => $employees->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'first_name'    => 'required|string|max:50',
            'last_name'     => 'required|string|max:50',
            'email'         => 'required|email|max:100',
            'job_title'     => 'nullable|string|max:100',
            'department_id' => 'nullable|uuid|exists:departments,id',
            'role'          => 'in:employee,manager,admin',
            'start_date'    => 'nullable|date',
        ]);

        $tenant = app('tenant');

        return DB::transaction(function () use ($request, $tenant) {
            $tempPassword = Str::random(16);

            $user = User::create([
                'tenant_id' => $tenant->id,
                'email'     => $request->email,
                'password'  => Hash::make($tempPassword),
                'role'      => $request->input('role', 'employee'),
            ]);

            $employee = Employee::create([
                'tenant_id'     => $tenant->id,
                'user_id'       => $user->id,
                'department_id' => $request->department_id,
                'first_name'    => $request->first_name,
                'last_name'     => $request->last_name,
                'job_title'     => $request->job_title,
                'start_date'    => $request->start_date,
            ]);

            // Provision leave balances for current year
            $this->provisionBalances($tenant, $employee);

            Mail::to($user->email)->queue(new EmployeeInviteMail($tenant, $employee, $tempPassword));

            return response()->json($this->format($employee->load('user', 'department')), 201);
        });
    }

    public function show(string $id): JsonResponse
    {
        $tenant   = app('tenant');
        $employee = Employee::where('tenant_id', $tenant->id)->with(['user', 'department'])->findOrFail($id);

        return response()->json($this->format($employee));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $tenant   = app('tenant');
        $employee = Employee::where('tenant_id', $tenant->id)->findOrFail($id);

        $request->validate([
            'first_name'    => 'sometimes|string|max:50',
            'last_name'     => 'sometimes|string|max:50',
            'job_title'     => 'nullable|string|max:100',
            'department_id' => 'nullable|uuid|exists:departments,id',
            'role'          => 'sometimes|in:employee,manager,admin',
            'start_date'    => 'nullable|date',
        ]);

        $employee->update($request->only(['first_name', 'last_name', 'job_title', 'department_id', 'start_date']));

        if ($request->has('role')) {
            $employee->user->update(['role' => $request->role]);
        }

        return response()->json($this->format($employee->load('user', 'department')));
    }

    public function destroy(string $id): JsonResponse
    {
        $tenant   = app('tenant');
        $employee = Employee::where('tenant_id', $tenant->id)->findOrFail($id);
        $employee->update(['is_active' => false]);

        return response()->json(['message' => 'Employee deactivated.']);
    }

    private function provisionBalances(mixed $tenant, Employee $employee): void
    {
        $year     = now()->year;
        $policies = $tenant->leavePolicies()->with('leaveType')->get();

        foreach ($policies as $policy) {
            \App\Models\LeaveBalance::firstOrCreate(
                [
                    'tenant_id'     => $tenant->id,
                    'employee_id'   => $employee->id,
                    'leave_type_id' => $policy->leave_type_id,
                    'year'          => $year,
                ],
                ['entitled_days' => $policy->days_allowed]
            );
        }
    }

    private function format(Employee $e): array
    {
        return [
            'id'         => $e->id,
            'user_id'    => $e->user_id,
            'first_name' => $e->first_name,
            'last_name'  => $e->last_name,
            'full_name'  => $e->full_name,
            'email'      => $e->email,
            'role'       => $e->role,
            'job_title'  => $e->job_title,
            'start_date' => $e->start_date?->toDateString(),
            'is_active'  => $e->is_active,
            'department' => $e->department ? [
                'id'   => $e->department->id,
                'name' => $e->department->name,
            ] : null,
        ];
    }
}
