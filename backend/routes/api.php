<?php

use App\Http\Controllers\Api\ApprovalStepController;
use App\Http\Controllers\Api\BillingController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\LeavePolicyController;
use App\Http\Controllers\Api\LeaveRequestController;
use App\Http\Controllers\Api\LeaveTypeController;
use App\Http\Controllers\Auth\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // Auth — tenant resolved from header/subdomain
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Stripe webhook (unauthenticated, signature-verified)
    Route::post('/billing/webhook', [BillingController::class, 'webhook']);

    // Authenticated routes
    Route::middleware('auth:sanctum')->group(function () {

        // Always reachable, even on an expired plan — otherwise users could
        // never load their session or upgrade out of an expired trial.
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
        Route::post('/auth/change-password', [AuthController::class, 'changePassword']);
        Route::post('/billing/checkout', [BillingController::class, 'checkout']);
        Route::post('/billing/portal', [BillingController::class, 'portal']);

        // Feature routes — gated behind an active subscription.
        Route::middleware('subscription')->group(function () {

        // Dashboard
        Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
        Route::get('/dashboard/balances', [DashboardController::class, 'balances']);
        Route::get('/calendar', [DashboardController::class, 'calendar']);

        // Employees (admin only)
        Route::apiResource('employees', EmployeeController::class);

        // Departments
        Route::apiResource('departments', DepartmentController::class);

        // Leave types (admin only)
        Route::get('/leave-types', [LeaveTypeController::class, 'index']);
        Route::post('/leave-types', [LeaveTypeController::class, 'store']);
        Route::put('/leave-types/{id}', [LeaveTypeController::class, 'update']);

        // Leave policies (admin only)
        Route::get('/leave-policies', [LeavePolicyController::class, 'index']);
        Route::post('/leave-policies', [LeavePolicyController::class, 'store']);
        Route::put('/leave-policies/{id}', [LeavePolicyController::class, 'update']);

        // Approval steps (admin only)
        Route::get('/approval-steps', [ApprovalStepController::class, 'index']);
        Route::post('/approval-steps', [ApprovalStepController::class, 'store']);
        Route::delete('/approval-steps/{id}', [ApprovalStepController::class, 'destroy']);

        // Leave requests
        Route::get('/leave-requests', [LeaveRequestController::class, 'index']);
        Route::post('/leave-requests', [LeaveRequestController::class, 'store']);
        Route::get('/leave-requests/{id}', [LeaveRequestController::class, 'show']);
        Route::patch('/leave-requests/{id}/approve', [LeaveRequestController::class, 'approve']);
        Route::patch('/leave-requests/{id}/reject', [LeaveRequestController::class, 'reject']);
        Route::patch('/leave-requests/{id}/cancel', [LeaveRequestController::class, 'cancel']);

        }); // end subscription-gated group
    });
});
