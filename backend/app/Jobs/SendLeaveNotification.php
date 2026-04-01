<?php

namespace App\Jobs;

use App\Mail\LeaveStatusMail;
use App\Models\ApprovalStep;
use App\Models\LeaveRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class SendLeaveNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        public LeaveRequest $leaveRequest,
        public string $event
    ) {}

    public function handle(): void
    {
        // Set RLS context for the queue worker
        DB::statement("SET app.tenant_id = '{$this->leaveRequest->tenant_id}'");

        $request = $this->leaveRequest->load(['employee.user', 'leaveType', 'tenant']);

        $this->sendToEmployee($request);
        $this->sendToApprovers($request);
    }

    private function sendToEmployee(LeaveRequest $request): void
    {
        $events = ['approved', 'rejected', 'step_approved'];
        if (! in_array($this->event, $events)) return;

        $email = $request->employee->email;
        if ($email) {
            Mail::to($email)->send(new LeaveStatusMail($request, $this->event));
        }
    }

    private function sendToApprovers(LeaveRequest $request): void
    {
        if ($this->event !== 'submitted' && $this->event !== 'step_approved') return;

        $steps = ApprovalStep::where('tenant_id', $request->tenant_id)
            ->where(fn ($q) => $q->whereNull('leave_type_id')
                ->orWhere('leave_type_id', $request->leave_type_id))
            ->where('step_order', $request->current_step)
            ->get();

        foreach ($steps as $step) {
            // Find eligible approvers with the required role
            $approvers = \App\Models\User::where('tenant_id', $request->tenant_id)
                ->where('role', $step->approver_role)
                ->get();

            foreach ($approvers as $approver) {
                Mail::to($approver->email)->send(new LeaveStatusMail($request, 'submitted'));
            }
        }
    }
}
