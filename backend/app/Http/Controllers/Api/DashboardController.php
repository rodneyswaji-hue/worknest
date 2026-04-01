<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\Employee;
use App\Models\Department;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats(Request $request): JsonResponse
    {
        $tenant = app('tenant');
        $today  = now()->toDateString();

        $totalEmployees = Employee::where('tenant_id', $tenant->id)
            ->where('is_active', true)
            ->count();

        $onLeaveToday = LeaveRequest::where('tenant_id', $tenant->id)
            ->where('status', 'approved')
            ->whereDate('start_date', '<=', $today)
            ->whereDate('end_date', '>=', $today)
            ->distinct('employee_id')
            ->count('employee_id');

        $pendingApprovals = LeaveRequest::where('tenant_id', $tenant->id)
            ->where('status', 'pending')
            ->count();

        $departments = Department::where('tenant_id', $tenant->id)
            ->withCount([
                'employees as total' => fn ($q) => $q->where('is_active', true),
                'employees as on_leave' => fn ($q) => $q->whereHas('leaveRequests', fn ($lr) =>
                    $lr->where('status', 'approved')
                        ->whereDate('start_date', '<=', $today)
                        ->whereDate('end_date', '>=', $today)
                ),
            ])
            ->get()
            ->map(fn ($d) => [
                'name'     => $d->name,
                'total'    => $d->total,
                'on_leave' => $d->on_leave,
            ]);

        $leaveByType = LeaveRequest::where('tenant_id', $tenant->id)
            ->where('status', 'approved')
            ->whereYear('start_date', now()->year)
            ->with('leaveType')
            ->get()
            ->groupBy('leave_type_id')
            ->map(fn ($group) => [
                'name'  => $group->first()->leaveType->name,
                'color' => $group->first()->leaveType->color,
                'count' => $group->count(),
            ])
            ->values();

        return response()->json([
            'total_employees'  => $totalEmployees,
            'on_leave_today'   => $onLeaveToday,
            'pending_approvals' => $pendingApprovals,
            'departments'      => $departments,
            'leave_by_type'    => $leaveByType,
        ]);
    }

    public function balances(Request $request): JsonResponse
    {
        $tenant   = app('tenant');
        $employee = $request->user()->employee;

        $balances = LeaveBalance::where('tenant_id', $tenant->id)
            ->where('employee_id', $employee->id)
            ->where('year', now()->year)
            ->with('leaveType')
            ->get()
            ->map(fn ($b) => [
                'id'             => $b->id,
                'year'           => $b->year,
                'entitled_days'  => (float) $b->entitled_days,
                'used_days'      => (float) $b->used_days,
                'pending_days'   => (float) $b->pending_days,
                'remaining_days' => (float) $b->remaining_days,
                'leave_type'     => $b->leaveType,
            ]);

        return response()->json($balances);
    }

    public function calendar(Request $request): JsonResponse
    {
        $tenant = app('tenant');
        $from   = $request->query('from', now()->startOfMonth()->toDateString());
        $to     = $request->query('to', now()->endOfMonth()->toDateString());

        $entries = LeaveRequest::where('tenant_id', $tenant->id)
            ->where('status', 'approved')
            ->where('start_date', '<=', $to)
            ->where('end_date', '>=', $from)
            ->with(['employee.user', 'leaveType'])
            ->get()
            ->map(fn ($r) => [
                'employee'   => [
                    'id'         => $r->employee->id,
                    'first_name' => $r->employee->first_name,
                    'last_name'  => $r->employee->last_name,
                    'full_name'  => $r->employee->full_name,
                ],
                'leave_type' => [
                    'id'    => $r->leaveType->id,
                    'name'  => $r->leaveType->name,
                    'color' => $r->leaveType->color,
                ],
                'start_date' => $r->start_date->toDateString(),
                'end_date'   => $r->end_date->toDateString(),
            ]);

        return response()->json($entries);
    }
}
