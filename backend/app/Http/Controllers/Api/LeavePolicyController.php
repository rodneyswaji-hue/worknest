<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeavePolicy;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeavePolicyController extends Controller
{
    public function index(): JsonResponse
    {
        $tenant   = app('tenant');
        $policies = LeavePolicy::where('tenant_id', $tenant->id)
            ->with('leaveType')
            ->get();

        return response()->json($policies->map(fn ($p) => [
            'id'             => $p->id,
            'days_allowed'   => $p->days_allowed,
            'carry_over_days' => $p->carry_over_days,
            'accrual_type'   => $p->accrual_type,
            'leave_type'     => $p->leaveType,
        ]));
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'leave_type_id'  => 'required|uuid|exists:leave_types,id',
            'days_allowed'   => 'required|integer|min:1',
            'carry_over_days' => 'integer|min:0',
            'accrual_type'   => 'in:upfront,monthly,none',
        ]);

        $tenant = app('tenant');

        $policy = LeavePolicy::create([
            'tenant_id'      => $tenant->id,
            'leave_type_id'  => $request->leave_type_id,
            'days_allowed'   => $request->days_allowed,
            'carry_over_days' => $request->input('carry_over_days', 0),
            'accrual_type'   => $request->input('accrual_type', 'upfront'),
        ]);

        return response()->json($policy->load('leaveType'), 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $tenant = app('tenant');
        $policy = LeavePolicy::where('tenant_id', $tenant->id)->findOrFail($id);

        $request->validate([
            'days_allowed'   => 'sometimes|integer|min:1',
            'carry_over_days' => 'sometimes|integer|min:0',
            'accrual_type'   => 'sometimes|in:upfront,monthly,none',
        ]);

        $policy->update($request->only(['days_allowed', 'carry_over_days', 'accrual_type']));

        return response()->json($policy->load('leaveType'));
    }
}
