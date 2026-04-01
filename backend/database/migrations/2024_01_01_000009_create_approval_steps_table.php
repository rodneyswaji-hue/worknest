<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('approval_steps', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('tenant_id');
            $table->uuid('leave_type_id')->nullable();
            $table->integer('step_order')->default(1);
            $table->enum('approver_role', ['manager', 'hr', 'admin']);
            $table->uuid('approver_id')->nullable();
            $table->timestamps();

            $table->foreign('tenant_id')->references('id')->on('tenants')->cascadeOnDelete();
            $table->foreign('leave_type_id')->references('id')->on('leave_types')->nullOnDelete();
            $table->foreign('approver_id')->references('id')->on('employees')->nullOnDelete();
        });

        Schema::create('leave_approvals', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('tenant_id');
            $table->uuid('leave_request_id');
            $table->integer('step');
            $table->uuid('approver_id');
            $table->enum('decision', ['approved', 'rejected']);
            $table->text('comment')->nullable();
            $table->timestamp('decided_at');
            $table->timestamps();

            $table->foreign('tenant_id')->references('id')->on('tenants')->cascadeOnDelete();
            $table->foreign('leave_request_id')->references('id')->on('leave_requests')->cascadeOnDelete();
            $table->foreign('approver_id')->references('id')->on('employees')->cascadeOnDelete();
        });

        DB::statement('ALTER TABLE approval_steps ENABLE ROW LEVEL SECURITY');
        DB::statement('ALTER TABLE approval_steps FORCE ROW LEVEL SECURITY');
        DB::statement("
            CREATE POLICY tenant_isolation ON approval_steps
            USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
        ");

        DB::statement('ALTER TABLE leave_approvals ENABLE ROW LEVEL SECURITY');
        DB::statement('ALTER TABLE leave_approvals FORCE ROW LEVEL SECURITY');
        DB::statement("
            CREATE POLICY tenant_isolation ON leave_approvals
            USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
        ");
    }

    public function down(): void
    {
        DB::statement('DROP POLICY IF EXISTS tenant_isolation ON leave_approvals');
        DB::statement('DROP POLICY IF EXISTS tenant_isolation ON approval_steps');
        Schema::dropIfExists('leave_approvals');
        Schema::dropIfExists('approval_steps');
    }
};
