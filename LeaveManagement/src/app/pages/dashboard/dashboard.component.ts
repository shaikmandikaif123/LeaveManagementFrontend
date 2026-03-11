import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LeaveService } from '../../core/services/leave.service';
import { Leave, LeaveBalance } from '../../core/models/leave.model';
import { User } from '../../core/models/user.model';
import { LoggerService } from '../../core/services/logger.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  standalone: true,
  imports: [CommonModule, RouterLink]
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  leaves: Leave[] = [];
  leaveBalance: LeaveBalance | null = null;
  loading = true;
  error = '';

  constructor(
    private authService: AuthService,
    private leaveService: LeaveService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser) {
      this.loadData();
    }
  }

  loadData(): void {
    if (!this.currentUser) return;

    this.logger.info(`Loading dashboard for user: ${this.currentUser.id}`);
    this.loading = true;

    this.leaveService.getMyLeaves(this.currentUser.id).subscribe({
      next: (leaves) => {
        this.leaves = leaves;
        this.leaveService.getLeaveBalance(this.currentUser!.id).subscribe({
          next: (balance) => {
            this.leaveBalance = balance;
            this.loading = false;
          },
          error: (error) => {
            this.error = 'Failed to load leave balance';
            this.loading = false;
            this.logger.error(this.error);
          }
        });
      },
      error: (error) => {
        this.error = 'Failed to load leaves';
        this.loading = false;
        this.logger.error(this.error);
      }
    });
  }

  getPendingCount(): number {
    return this.leaves.filter(l => l.status === 'PENDING').length;
  }

  getApprovedCount(): number {
    return this.leaves.filter(l => l.status === 'APPROVED').length;
  }

  getRejectedCount(): number {
    return this.leaves.filter(l => l.status === 'REJECTED').length;
  }
}
