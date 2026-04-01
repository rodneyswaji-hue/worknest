<?php

namespace App\Mail;

use App\Models\Employee;
use App\Models\Tenant;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class EmployeeInviteMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Tenant $tenant,
        public Employee $employee,
        public string $tempPassword
    ) {}

    public function build(): static
    {
        $frontendUrl  = config('app.frontend_url', 'http://localhost:3000');
        $workspaceUrl = str_replace('://', "://{$this->tenant->slug}.", $frontendUrl) . '/login';

        return $this
            ->subject("You've been invited to {$this->tenant->name} on WorkNest")
            ->html($this->renderHtml($workspaceUrl));
    }

    private function renderHtml(string $loginUrl): string
    {
        $name     = htmlspecialchars($this->employee->first_name);
        $company  = htmlspecialchars($this->tenant->name);
        $email    = htmlspecialchars($this->employee->email);
        $password = htmlspecialchars($this->tempPassword);

        return <<<HTML
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #1a1a1a;">
          <h1 style="color: #3b5a9d;">Hi {$name},</h1>
          <p>You've been added to <strong>{$company}</strong>'s workspace on WorkNest.</p>
          <p>Your login credentials:</p>
          <ul>
            <li><strong>Email:</strong> {$email}</li>
            <li><strong>Temporary password:</strong> {$password}</li>
          </ul>
          <p>Please change your password after logging in.</p>
          <p>
            <a href="{$loginUrl}" style="background: #3b5a9d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Sign in now
            </a>
          </p>
        </body>
        </html>
        HTML;
    }
}
