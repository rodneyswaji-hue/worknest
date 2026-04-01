<?php

namespace App\Mail;

use App\Models\LeaveRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class LeaveStatusMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public LeaveRequest $leaveRequest,
        public string $event
    ) {}

    public function build(): static
    {
        $subject = match ($this->event) {
            'submitted'    => 'New leave request pending your approval',
            'approved'     => 'Your leave request has been approved ✓',
            'rejected'     => 'Your leave request has been declined',
            'step_approved' => 'Your leave request is progressing through approval',
            default        => 'Leave request update',
        };

        return $this->subject($subject)->html($this->renderHtml());
    }

    private function renderHtml(): string
    {
        $r        = $this->leaveRequest;
        $employee = htmlspecialchars($r->employee->full_name);
        $type     = htmlspecialchars($r->leaveType->name);
        $from     = $r->start_date->format('d M Y');
        $to       = $r->end_date->format('d M Y');
        $days     = $r->days_requested;

        $body = match ($this->event) {
            'submitted' => "<p><strong>{$employee}</strong> has submitted a {$type} request from {$from} to {$to} ({$days} days). Please review it in your WorkNest dashboard.</p>",
            'approved'  => "<p>Great news! Your {$type} request from {$from} to {$to} ({$days} days) has been <strong style='color:green'>approved</strong>.</p>",
            'rejected'  => "<p>Your {$type} request from {$from} to {$to} has been <strong style='color:red'>declined</strong>." . ($r->rejection_reason ? "<br>Reason: " . htmlspecialchars($r->rejection_reason) : '') . '</p>',
            default     => "<p>Your leave request is being processed.</p>",
        };

        return <<<HTML
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #1a1a1a;">
          <h2 style="color: #3b5a9d;">WorkNest — Leave Update</h2>
          {$body}
          <p style="color: #666; font-size: 12px; margin-top: 32px;">WorkNest · Automated notification</p>
        </body>
        </html>
        HTML;
    }
}
