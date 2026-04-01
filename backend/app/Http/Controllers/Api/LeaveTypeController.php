<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LeaveType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeaveTypeController extends Controller
{
    public function index(): JsonResponse
    {
        $tenant = app('tenant');
        $types  = LeaveType::where('tenant_id', $tenant->id)->orderBy('name')->get();

        return response()->json($types);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name'              => 'required|string|max:100',
            'color'             => 'required|string|max:20',
            'requires_approval' => 'boolean',
            'is_paid'           => 'boolean',
        ]);

        $tenant = app('tenant');

        $type = LeaveType::create([
            'tenant_id'         => $tenant->id,
            'name'              => $request->name,
            'color'             => $request->color,
            'requires_approval' => $request->boolean('requires_approval', true),
            'is_paid'           => $request->boolean('is_paid', true),
        ]);

        return response()->json($type, 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $tenant = app('tenant');
        $type   = LeaveType::where('tenant_id', $tenant->id)->findOrFail($id);

        $request->validate([
            'name'              => 'sometimes|string|max:100',
            'color'             => 'sometimes|string|max:20',
            'requires_approval' => 'boolean',
            'is_paid'           => 'boolean',
        ]);

        $type->update($request->only(['name', 'color', 'requires_approval', 'is_paid']));

        return response()->json($type);
    }
}
