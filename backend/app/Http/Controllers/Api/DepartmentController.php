<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    public function index(): JsonResponse
    {
        $tenant = app('tenant');
        $depts  = Department::where('tenant_id', $tenant->id)
            ->with('manager')
            ->orderBy('name')
            ->get();

        return response()->json($depts);
    }

    public function show(string $id): JsonResponse
    {
        $tenant = app('tenant');
        $dept   = Department::where('tenant_id', $tenant->id)->with('manager')->findOrFail($id);

        return response()->json($dept);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name'       => 'required|string|max:100',
            'manager_id' => 'nullable|uuid|exists:employees,id',
        ]);

        $tenant = app('tenant');
        $dept   = Department::create([
            'tenant_id'  => $tenant->id,
            'name'       => $request->name,
            'manager_id' => $request->manager_id,
        ]);

        return response()->json($dept->load('manager'), 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $tenant = app('tenant');
        $dept   = Department::where('tenant_id', $tenant->id)->findOrFail($id);

        $request->validate([
            'name'       => 'sometimes|string|max:100',
            'manager_id' => 'nullable|uuid|exists:employees,id',
        ]);

        $dept->update($request->only(['name', 'manager_id']));

        return response()->json($dept->load('manager'));
    }

    public function destroy(string $id): JsonResponse
    {
        $tenant = app('tenant');
        $dept   = Department::where('tenant_id', $tenant->id)->findOrFail($id);
        $dept->delete();

        return response()->json(['message' => 'Department deleted.']);
    }
}
