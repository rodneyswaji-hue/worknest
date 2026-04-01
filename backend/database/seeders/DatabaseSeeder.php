<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveBalance;
use App\Models\LeavePolicy;
use App\Models\LeaveType;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::create([
            'name'          => 'Demo Company',
            'slug'          => 'demo',
            'plan'          => 'trial',
            'trial_ends_at' => now()->addDays(14),
        ]);

        DB::statement("SET app.tenant_id = '{$tenant->id}'");

        // Admin user
        $adminUser = User::create([
            'tenant_id' => $tenant->id,
            'email'     => 'admin@demo.worknest.app',
            'password'  => Hash::make('password'),
            'role'      => 'admin',
        ]);

        $engineering = Department::create([
            'tenant_id' => $tenant->id,
            'name'      => 'Engineering',
        ]);

        $hr = Department::create([
            'tenant_id' => $tenant->id,
            'name'      => 'Human Resources',
        ]);

        $admin = Employee::create([
            'tenant_id'     => $tenant->id,
            'user_id'       => $adminUser->id,
            'department_id' => $engineering->id,
            'first_name'    => 'Alex',
            'last_name'     => 'Admin',
            'job_title'     => 'CTO',
            'start_date'    => '2022-01-01',
        ]);

        // Manager user
        $managerUser = User::create([
            'tenant_id' => $tenant->id,
            'email'     => 'manager@demo.worknest.app',
            'password'  => Hash::make('password'),
            'role'      => 'manager',
        ]);

        $manager = Employee::create([
            'tenant_id'     => $tenant->id,
            'user_id'       => $managerUser->id,
            'department_id' => $engineering->id,
            'first_name'    => 'Morgan',
            'last_name'     => 'Manager',
            'job_title'     => 'Engineering Manager',
            'start_date'    => '2022-06-01',
        ]);

        $engineering->update(['manager_id' => $manager->id]);

        // Employee user
        $empUser = User::create([
            'tenant_id' => $tenant->id,
            'email'     => 'employee@demo.worknest.app',
            'password'  => Hash::make('password'),
            'role'      => 'employee',
        ]);

        $employee = Employee::create([
            'tenant_id'     => $tenant->id,
            'user_id'       => $empUser->id,
            'department_id' => $engineering->id,
            'first_name'    => 'Sam',
            'last_name'     => 'Employee',
            'job_title'     => 'Software Engineer',
            'start_date'    => '2023-03-01',
        ]);

        // Leave types
        $annual = LeaveType::create([
            'tenant_id'         => $tenant->id,
            'name'              => 'Annual Leave',
            'color'             => '#4C6EF5',
            'requires_approval' => true,
            'is_paid'           => true,
        ]);

        $sick = LeaveType::create([
            'tenant_id'         => $tenant->id,
            'name'              => 'Sick Leave',
            'color'             => '#F03E3E',
            'requires_approval' => false,
            'is_paid'           => true,
        ]);

        // Policies
        LeavePolicy::create([
            'tenant_id'      => $tenant->id,
            'leave_type_id'  => $annual->id,
            'days_allowed'   => 21,
            'carry_over_days' => 5,
            'accrual_type'   => 'upfront',
        ]);

        LeavePolicy::create([
            'tenant_id'      => $tenant->id,
            'leave_type_id'  => $sick->id,
            'days_allowed'   => 14,
            'carry_over_days' => 0,
            'accrual_type'   => 'upfront',
        ]);

        // Balances for current year
        $year = now()->year;
        foreach ([$admin, $manager, $employee] as $emp) {
            LeaveBalance::create([
                'tenant_id' => $tenant->id, 'employee_id' => $emp->id,
                'leave_type_id' => $annual->id, 'year' => $year,
                'entitled_days' => 21, 'used_days' => 3, 'pending_days' => 0,
            ]);
            LeaveBalance::create([
                'tenant_id' => $tenant->id, 'employee_id' => $emp->id,
                'leave_type_id' => $sick->id, 'year' => $year,
                'entitled_days' => 14, 'used_days' => 1, 'pending_days' => 0,
            ]);
        }

        $this->command->info('Demo tenant seeded!');
        $this->command->info('  Admin:    admin@demo.worknest.app / password');
        $this->command->info('  Manager:  manager@demo.worknest.app / password');
        $this->command->info('  Employee: employee@demo.worknest.app / password');
        $this->command->info('  URL:      http://demo.localhost:3000');
    }
}
