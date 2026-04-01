<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ApprovalStep;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ApprovalStepController extends Controller
{
    public function index(): JsonResponse
    {
        $tenant = app('tenant');
        $steps  = ApprovalStep::where('tenant_id', $tenant->id)
            ->with(['leaveType', 'approver'])
            ->orderBy('step_order')
            ->get();

        return response()->json($steps->map(fn ($s) => [
            'id'            => $s->id,
            'step_order'    => $s->step_order,
            'approver_role' => $s->approver_role,
            'leave_type'    => $s->leaveType,
            'approver'      => $s->approver,
        ]));
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'leave_type_id' => 'nullable|uuid|exists:leave_types,id',
            'step_order'    => 'required|integer|min:1',
            'approver_role' => 'required|in:manager,hr,admin',
        ]);

        $tenant = app('tenant');

        $step = ApprovalStep::create([
            'tenant_id'     => $tenant->id,
            'leave_type_id' => $request->leave_type_id,
            'step_order'    => $request->step_order,
            'approver_role' => $request->approver_role,
        ]);

        return response()->json($step->load('leaveType'), 201);
    }

    public function destroy(string $id): JsonResponse
    {
        $tenant = app('tenant');
        $step   = ApprovalStep::where('tenant_id', $tenant->id)->findOrFail($id);
        $step->delete();

        return response()->json(['message' => 'Step removed.']);
    }
}
