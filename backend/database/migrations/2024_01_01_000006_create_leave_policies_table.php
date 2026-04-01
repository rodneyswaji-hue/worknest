<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leave_policies', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('tenant_id');
            $table->uuid('leave_type_id');
            $table->integer('days_allowed')->default(21);
            $table->integer('carry_over_days')->default(0);
            $table->enum('accrual_type', ['upfront', 'monthly', 'none'])->default('upfront');
            $table->timestamps();

            $table->foreign('tenant_id')->references('id')->on('tenants')->cascadeOnDelete();
            $table->foreign('leave_type_id')->references('id')->on('leave_types')->cascadeOnDelete();
            $table->unique(['tenant_id', 'leave_type_id']);
        });

        DB::statement('ALTER TABLE leave_policies ENABLE ROW LEVEL SECURITY');
        DB::statement('ALTER TABLE leave_policies FORCE ROW LEVEL SECURITY');
        DB::statement("
            CREATE POLICY tenant_isolation ON leave_policies
            USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
        ");
    }

    public function down(): void
    {
        DB::statement('DROP POLICY IF EXISTS tenant_isolation ON leave_policies');
        Schema::dropIfExists('leave_policies');
    }
};
