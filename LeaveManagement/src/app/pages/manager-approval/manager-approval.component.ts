import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { LeaveService } from '../../core/services/leave.service';
import { AuthService } from '../../core/services/auth.service';
import { Leave, LeaveStatus } from '../../core/models/leave.model';
import { LoggerService } from '../../core/services/logger.service';

@Component({
  selector: 'app-manager-approval',
  templateUrl: './manager-approval.component.html',
  styleUrls: ['./manager-approval.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule]
})
export class ManagerApprovalComponent implements OnInit {
  pendingLeaves: Leave[] = [];
  loading = true;
  error = '';
  selectedLeave: Leave | null = null;
  rejectionReason = '';
  showRejectionForm = false;

  constructor(
    private leaveService: LeaveService,
    private authService: AuthService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    if (!this.authService.isManager()) {
      this.error = 'You do not have permission to access this page';
      this.loading = false;
      return;
    }
    this.loadPendingLeaves();
  }

  loadPendingLeaves(): void {
    this.logger.info('Loading pending leaves for approval');
    this.leaveService.getPendingLeaves().subscribe({
      next: (leaves) => {
        this.pendingLeaves = leaves;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load pending leaves';
        this.loading = false;
        this.logger.error(this.error);
      }
    });
  }

  selectLeave(leave: Leave): void {
    this.selectedLeave = leave;
    this.showRejectionForm = false;
    this.rejectionReason = '';
  }

  approveLeave(): void {
    if (!this.selectedLeave) return;

    this.loading = true;
    this.leaveService.approveLeave({
      leaveId: this.selectedLeave.id,
      status: LeaveStatus.APPROVED
    }).subscribe({
      next: () => {
        this.logger.info(`Leave ${this.selectedLeave?.id} approved`);
        this.removeLeaveFromList();
        this.selectedLeave = null;
        this.loadPendingLeaves();
      },
      error: (error) => {
        this.error = error.message || 'Failed to approve leave';
        this.loading = false;
        this.logger.error(this.error);
      }
    });
  }

  showRejectForm(): void {
    this.showRejectionForm = true;
  }

  rejectLeave(): void {
    if (!this.selectedLeave || !this.rejectionReason.trim()) {
      this.error = 'Please provide a rejection reason';
      return;
    }

    this.loading = true;
    this.leaveService.rejectLeave({
      leaveId: this.selectedLeave.id,
      status: LeaveStatus.REJECTED,
      rejectionReason: this.rejectionReason
    }).subscribe({
      next: () => {
        this.logger.info(`Leave ${this.selectedLeave?.id} rejected`);
        this.removeLeaveFromList();
        this.selectedLeave = null;
        this.loadPendingLeaves();
      },
      error: (error) => {
        this.error = error.message || 'Failed to reject leave';
        this.loading = false;
        this.logger.error(this.error);
      }
    });
  }

  cancelAction(): void {
    this.selectedLeave = null;
    this.showRejectionForm = false;
    this.rejectionReason = '';
  }

  private removeLeaveFromList(): void {
    if (this.selectedLeave) {
      this.pendingLeaves = this.pendingLeaves.filter(l => l.id !== this.selectedLeave!.id);
    }
  }
}
