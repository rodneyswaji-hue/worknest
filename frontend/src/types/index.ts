export type Role = "super_admin" | "admin" | "manager" | "employee";

export type Plan = "trial" | "starter" | "growth" | "enterprise";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
  trial_ends_at: string | null;
}

export interface User {
  id: string;
  email: string;
  role: Role;
  tenant: Tenant;
  employee?: Employee;
}

export interface Department {
  id: string;
  name: string;
  manager?: Employee;
}

export interface Employee {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  job_title: string;
  department?: Department;
  start_date: string;
  is_active: boolean;
  email: string;
  role: Role;
}

export interface LeaveType {
  id: string;
  name: string;
  color: string;
  requires_approval: boolean;
  is_paid: boolean;
}

export interface LeavePolicy {
  id: string;
  leave_type: LeaveType;
  days_allowed: number;
  carry_over_days: number;
  accrual_type: "upfront" | "monthly" | "none";
}

export interface LeaveBalance {
  id: string;
  leave_type: LeaveType;
  entitled_days: number;
  used_days: number;
  pending_days: number;
  remaining_days: number;
  year: number;
}

export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";

export interface LeaveRequest {
  id: string;
  employee: Employee;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  days_requested: number;
  status: LeaveStatus;
  reason: string;
  rejection_reason: string | null;
  current_step: number;
  created_at: string;
}

export interface ApprovalStep {
  id: string;
  step_order: number;
  approver_role: "manager" | "hr" | "admin";
  approver?: Employee;
}

export interface LeaveApproval {
  id: string;
  step: number;
  decision: "approved" | "rejected";
  comment: string | null;
  decided_at: string | null;
  approver: { id: string; full_name: string } | null;
}

export interface LeaveRequestDetail extends LeaveRequest {
  approvals: LeaveApproval[];
}

export interface DashboardStats {
  total_employees: number;
  on_leave_today: number;
  pending_approvals: number;
  departments: {
    name: string;
    on_leave: number;
    total: number;
  }[];
  leave_by_type: {
    name: string;
    color: string;
    count: number;
  }[];
}

export interface CalendarEntry {
  employee: Employee;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}
