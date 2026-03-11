import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { LeaveService } from '../../core/services/leave.service';
import { LeaveBalance } from '../../core/models/leave.model';
import { LoggerService } from '../../core/services/logger.service';

@Component({
  selector: 'app-leave-balance',
  templateUrl: './leave-balance.component.html',
  styleUrls: ['./leave-balance.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class LeaveBalanceComponent implements OnInit {
  leaveBalance: LeaveBalance | null = null;
  loading = true;
  error = '';

  constructor(
    private authService: AuthService,
    private leaveService: LeaveService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.loadLeaveBalance(currentUser.id);
    }
  }

  loadLeaveBalance(employeeId: string): void {
    this.logger.info(`Loading leave balance for employee: ${employeeId}`);
    this.leaveService.getLeaveBalance(employeeId).subscribe({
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
  }

  getTotalLeavesUsed(): number {
    if (!this.leaveBalance) return 0;
    const totalAvailable = this.leaveBalance.sick + this.leaveBalance.casual + this.leaveBalance.earned;
    return totalAvailable * 0.3; // Placeholder calculation
  }

  getBalancePercentage(type: 'sick' | 'casual' | 'earned'): number {
    if (!this.leaveBalance) return 0;
    const total = this.leaveBalance.sick + this.leaveBalance.casual + this.leaveBalance.earned;
    if (total === 0) return 0;
    return (this.leaveBalance[type] / total) * 100;
  }
}
