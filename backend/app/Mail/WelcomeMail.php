<?php

namespace App\Mail;

use App\Models\Employee;
use App\Models\Tenant;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class WelcomeMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Tenant $tenant,
        public Employee $employee
    ) {}

    public function build(): static
    {
        $frontendUrl = config('app.frontend_url', 'http://localhost:3000');
        $workspaceUrl = str_replace('://', "://{$this->tenant->slug}.", $frontendUrl);

        return $this
            ->subject("Welcome to WorkNest — {$this->tenant->name}")
            ->html($this->renderHtml($workspaceUrl));
    }

    private function renderHtml(string $workspaceUrl): string
    {
        $name = htmlspecialchars($this->employee->first_name);
        $company = htmlspecialchars($this->tenant->name);

        return <<<HTML
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #1a1a1a;">
          <h1 style="color: #3b5a9d;">Welcome to WorkNest, {$name}! 🎉</h1>
          <p>Your workspace for <strong>{$company}</strong> is ready.</p>
          <p>You can access your workspace at:</p>
          <p>
            <a href="{$workspaceUrl}" style="background: #3b5a9d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Go to my workspace
            </a>
          </p>
          <p style="color: #666; font-size: 14px;">Your 14-day free trial has started. No credit card required yet.</p>
        </body>
        </html>
        HTML;
    }
}
