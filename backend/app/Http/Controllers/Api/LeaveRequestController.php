<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\SendLeaveNotification;
use App\Models\ApprovalStep;
use App\Models\LeaveApproval;
use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LeaveRequestController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $tenant = app('tenant');
        $user   = $request->user();
        $scope  = $request->query('scope', 'own');

        $query = LeaveRequest::where('tenant_id', $tenant->id)
            ->with(['employee.department', 'employee.user', 'leaveType'])
            ->orderByDesc('created_at');

        if ($scope === 'own' || ! $user->isManager()) {
            $query->where('employee_id', $user->employee->id);
        } elseif ($scope === 'team' && $user->isManager() && ! $user->isAdmin()) {
            $managedDeptId = $user->employee->department_id;
            $query->whereHas('employee', fn ($q) => $q->where('department_id', $managedDeptId));
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        $requests = $query->paginate(20);

        return response()->json([
            'data' => $requests->map(fn ($r) => $this->format($r)),
            'meta' => [
                'current_page' => $requests->currentPage(),
                'last_page'    => $requests->lastPage(),
                'per_page'     => $requests->perPage(),
                'total'        => $requests->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'leave_type_id' => 'required|uuid|exists:leave_types,id',
            'start_date'    => 'required|date|after_or_equal:today',
            'end_date'      => 'required|date|after_or_equal:start_date',
            'reason'        => 'nullable|string|max:500',
        ]);

        $tenant   = app('tenant');
        $user     = $request->user();
        $employee = $user->employee;

        $daysRequested = $this->countWorkingDays(
            Carbon::parse($request->start_date),
            Carbon::parse($request->end_date)
        );

        $balance = LeaveBalance::where([
            'tenant_id'     => $tenant->id,
            'employee_id'   => $employee->id,
            'leave_type_id' => $request->leave_type_id,
            'year'          => now()->year,
        ])->first();

        if (! $balance || $balance->remaining_days < $daysRequested) {
            return response()->json(['message' => 'Insufficient leave balance.'], 422);
        }

        return DB::transaction(function () use ($request, $tenant, $employee, $daysRequested, $balance) {
            $leaveType = LeaveType::find($request->leave_type_id);

            $leaveRequest = LeaveRequest::create([
                'tenant_id'      => $tenant->id,
                'employee_id'    => $employee->id,
                'leave_type_id'  => $request->leave_type_id,
                'start_date'     => $request->start_date,
                'end_date'       => $request->end_date,
                'days_requested' => $daysRequested,
                'reason'         => $request->reason,
                'status'         => $leaveType->requires_approval ? 'pending' : 'approved',
                'current_step'   => 1,
            ]);

            // Reserve balance as pending
            $balance->increment('pending_days', $daysRequested);

            // If auto-approved, convert pending → used immediately
            if (! $leaveType->requires_approval) {
                $balance->decrement('pending_days', $daysRequested);
                $balance->increment('used_days', $daysRequested);
            } else {
                SendLeaveNotification::dispatch($leaveRequest, 'submitted');
            }

            return response()->json($this->format($leaveRequest->load(['employee.department', 'employee.user', 'leaveType'])), 201);
        });
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $tenant       = app('tenant');
        $user         = $request->user();
        $leaveRequest = LeaveRequest::where('tenant_id', $tenant->id)
            ->with(['employee.department', 'employee.user', 'leaveType', 'approvals.approver'])
            ->findOrFail($id);

        if ($denied = $this->denyUnlessCanView($user, $leaveRequest)) {
            return $denied;
        }

        return response()->json($this->formatDetail($leaveRequest));
    }

    public function approve(Request $request, string $id): JsonResponse
    {
        $tenant       = app('tenant');
        $user         = $request->user();
        $leaveRequest = LeaveRequest::where('tenant_id', $tenant->id)
            ->where('status', 'pending')
            ->findOrFail($id);

        if ($denied = $this->denyUnlessCanDecide($user, $leaveRequest)) {
            return $denied;
        }

        return DB::transaction(function () use ($leaveRequest, $user, $tenant) {
            // Check if there's a next approval step
            $nextStep = ApprovalStep::where('tenant_id', $tenant->id)
                ->where(fn ($q) => $q->whereNull('leave_type_id')
                    ->orWhere('leave_type_id', $leaveRequest->leave_type_id))
                ->where('step_order', '>', $leaveRequest->current_step)
                ->orderBy('step_order')
                ->first();

            LeaveApproval::create([
                'tenant_id'        => $tenant->id,
                'leave_request_id' => $leaveRequest->id,
                'step'             => $leaveRequest->current_step,
                'approver_id'      => $user->employee->id,
                'decision'         => 'approved',
                'decided_at'       => now(),
            ]);

            if ($nextStep) {
                $leaveRequest->increment('current_step');
                SendLeaveNotification::dispatch($leaveRequest, 'step_approved');
            } else {
                $leaveRequest->update(['status' => 'approved']);

                $balance = LeaveBalance::where([
                    'tenant_id'     => $leaveRequest->tenant_id,
                    'employee_id'   => $leaveRequest->employee_id,
                    'leave_type_id' => $leaveRequest->leave_type_id,
                    'year'          => $leaveRequest->start_date->year,
                ])->first();

                if ($balance) {
                    $balance->decrement('pending_days', $leaveRequest->days_requested);
                    $balance->increment('used_days', $leaveRequest->days_requested);
                }

                SendLeaveNotification::dispatch($leaveRequest, 'approved');
            }

            return response()->json($this->format($leaveRequest->fresh()->load(['employee.department', 'employee.user', 'leaveType'])));
        });
    }

    public function reject(Request $request, string $id): JsonResponse
    {
        $request->validate(['rejection_reason' => 'required|string|max:500']);

        $tenant       = app('tenant');
        $user         = $request->user();
        $leaveRequest = LeaveRequest::where('tenant_id', $tenant->id)
            ->where('status', 'pending')
            ->findOrFail($id);

        if ($denied = $this->denyUnlessCanDecide($user, $leaveRequest)) {
            return $denied;
        }

        return DB::transaction(function () use ($leaveRequest, $user, $request, $tenant) {
            LeaveApproval::create([
                'tenant_id'        => $tenant->id,
                'leave_request_id' => $leaveRequest->id,
                'step'             => $leaveRequest->current_step,
                'approver_id'      => $user->employee->id,
                'decision'         => 'rejected',
                'comment'          => $request->rejection_reason,
                'decided_at'       => now(),
            ]);

            $leaveRequest->update([
                'status'           => 'rejected',
                'rejection_reason' => $request->rejection_reason,
            ]);

            $balance = LeaveBalance::where([
                'tenant_id'     => $leaveRequest->tenant_id,
                'employee_id'   => $leaveRequest->employee_id,
                'leave_type_id' => $leaveRequest->leave_type_id,
                'year'          => $leaveRequest->start_date->year,
            ])->first();

            if ($balance) {
                $balance->decrement('pending_days', $leaveRequest->days_requested);
            }

            SendLeaveNotification::dispatch($leaveRequest, 'rejected');

            return response()->json($this->format($leaveRequest->fresh()->load(['employee.department', 'employee.user', 'leaveType'])));
        });
    }

    public function cancel(Request $request, string $id): JsonResponse
    {
        $tenant       = app('tenant');
        $user         = $request->user();
        $leaveRequest = LeaveRequest::where('tenant_id', $tenant->id)
            ->where('employee_id', $user->employee->id)
            ->where('status', 'pending')
            ->findOrFail($id);

        return DB::transaction(function () use ($leaveRequest, $tenant) {
            $leaveRequest->update(['status' => 'cancelled']);

            $balance = LeaveBalance::where([
                'tenant_id'     => $leaveRequest->tenant_id,
                'employee_id'   => $leaveRequest->employee_id,
                'leave_type_id' => $leaveRequest->leave_type_id,
                'year'          => $leaveRequest->start_date->year,
            ])->first();

            if ($balance) {
                $balance->decrement('pending_days', $leaveRequest->days_requested);
            }

            return response()->json(['message' => 'Request cancelled.']);
        });
    }

    /**
     * Managers may only decide on requests from their own department, and may
     * never approve/reject their own request. Admins can decide on any request.
     */
    private function denyUnlessCanDecide($user, LeaveRequest $leaveRequest): ?JsonResponse
    {
        if (! $user->isManager()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        if (! $user->isAdmin()) {
            if ($leaveRequest->employee_id === $user->employee->id) {
                return response()->json(['message' => 'You cannot decide on your own request.'], 403);
            }

            if ($leaveRequest->employee->department_id !== $user->employee->department_id) {
                return response()->json(['message' => 'You can only decide on requests from your team.'], 403);
            }
        }

        return null;
    }

    /**
     * The requesting employee, a manager of their department, or any admin
     * may view a request's detail.
     */
    private function denyUnlessCanView($user, LeaveRequest $leaveRequest): ?JsonResponse
    {
        if ($user->isAdmin()) {
            return null;
        }

        $isOwner = $leaveRequest->employee_id === $user->employee->id;
        $isTeamManager = $user->isManager()
            && $leaveRequest->employee->department_id === $user->employee->department_id;

        if (! $isOwner && ! $isTeamManager) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        return null;
    }

    private function countWorkingDays(Carbon $start, Carbon $end): int
    {
        $days = 0;
        foreach (CarbonPeriod::create($start, $end) as $date) {
            if (! $date->isWeekend()) {
                $days++;
            }
        }

        return $days;
    }

    private function format(LeaveRequest $r): array
    {
        $employee = $r->employee;

        return [
            'id'               => $r->id,
            'start_date'       => $r->start_date->toDateString(),
            'end_date'         => $r->end_date->toDateString(),
            'days_requested'   => (float) $r->days_requested,
            'status'           => $r->status,
            'reason'           => $r->reason,
            'rejection_reason' => $r->rejection_reason,
            'current_step'     => $r->current_step,
            'created_at'       => $r->created_at->toISOString(),
            'leave_type'       => $r->leaveType ? [
                'id'    => $r->leaveType->id,
                'name'  => $r->leaveType->name,
                'color' => $r->leaveType->color,
            ] : null,
            'employee' => $employee ? [
                'id'        => $employee->id,
                'full_name' => $employee->full_name,
                'email'     => $employee->email,
                'department' => $employee->department ? [
                    'id'   => $employee->department->id,
                    'name' => $employee->department->name,
                ] : null,
            ] : null,
        ];
    }

    private function formatDetail(LeaveRequest $r): array
    {
        return array_merge($this->format($r), [
            'approvals' => $r->approvals
                ->sortBy('step')
                ->values()
                ->map(fn ($a) => [
                    'id'         => $a->id,
                    'step'       => $a->step,
                    'decision'   => $a->decision,
                    'comment'    => $a->comment,
                    'decided_at' => $a->decided_at?->toISOString(),
                    'approver'   => $a->approver ? [
                        'id'        => $a->approver->id,
                        'full_name' => $a->approver->full_name,
                    ] : null,
                ])
                ->all(),
        ]);
    }
}
