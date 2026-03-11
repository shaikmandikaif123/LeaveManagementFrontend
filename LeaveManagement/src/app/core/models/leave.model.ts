export interface Leave {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  reason: string;
  status: LeaveStatus;
  appliedDate: Date;
  approvedBy?: string;
  approvalDate?: Date;
  rejectionReason?: string;
}

export interface LeaveCreateRequest {
  employeeId: string;
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  reason: string;
}

export interface LeaveApprovalRequest {
  leaveId: string;
  status: LeaveStatus;
  rejectionReason?: string;
}

export interface LeaveBalance {
  employeeId: string;
  sick: number;
  casual: number;
  earned: number;
  year: number;
}

export enum LeaveType {
  SICK = 'SICK',
  CASUAL = 'CASUAL',
  EARNED = 'EARNED',
  PERSONAL = 'PERSONAL',
  MATERNITY = 'MATERNITY'
}

export enum LeaveStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED'
}
