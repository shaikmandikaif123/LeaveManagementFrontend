import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Leave, LeaveCreateRequest, LeaveApprovalRequest, LeaveBalance, LeaveStatus } from '../models/leave.model';
import { LoggerService } from './logger.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  private apiUrl = `${environment.apiUrl}/leaves`;

  constructor(
    private http: HttpClient,
    private logger: LoggerService
  ) {
    this.logger.info('LeaveService initialized');
  }

  applyLeave(request: LeaveCreateRequest): Observable<Leave> {
    this.logger.info(`Applying leave for employee: ${request.employeeId}`);
    return this.http.post<Leave>(`${this.apiUrl}/apply`, request).pipe(
      catchError(error => {
        this.logger.error(`Failed to apply leave: ${error.message}`);
        return throwError(() => new Error(error.error?.message || 'Failed to apply leave'));
      })
    );
  }

  getMyLeaves(employeeId: string): Observable<Leave[]> {
    this.logger.info(`Fetching leaves for employee: ${employeeId}`);
    return this.http.get<Leave[]>(`${this.apiUrl}/employee/${employeeId}`).pipe(
      catchError(error => {
        this.logger.error(`Failed to fetch leaves: ${error.message}`);
        return throwError(() => new Error('Failed to fetch leaves'));
      })
    );
  }

  getLeaveBalance(employeeId: string): Observable<LeaveBalance> {
    this.logger.info(`Fetching leave balance for employee: ${employeeId}`);
    return this.http.get<LeaveBalance>(`${this.apiUrl}/balance/${employeeId}`).pipe(
      catchError(error => {
        this.logger.error(`Failed to fetch leave balance: ${error.message}`);
        return throwError(() => new Error('Failed to fetch leave balance'));
      })
    );
  }

  getPendingLeaves(): Observable<Leave[]> {
    this.logger.info('Fetching pending leaves for approval');
    return this.http.get<Leave[]>(`${this.apiUrl}/pending`).pipe(
      catchError(error => {
        this.logger.error(`Failed to fetch pending leaves: ${error.message}`);
        return throwError(() => new Error('Failed to fetch pending leaves'));
      })
    );
  }

  approveLeave(request: LeaveApprovalRequest): Observable<Leave> {
    this.logger.info(`Approving leave: ${request.leaveId}`);
    return this.http.post<Leave>(`${this.apiUrl}/approve`, request).pipe(
      catchError(error => {
        this.logger.error(`Failed to approve leave: ${error.message}`);
        return throwError(() => new Error(error.error?.message || 'Failed to approve leave'));
      })
    );
  }

  rejectLeave(request: LeaveApprovalRequest): Observable<Leave> {
    this.logger.info(`Rejecting leave: ${request.leaveId}`);
    return this.http.post<Leave>(`${this.apiUrl}/reject`, request).pipe(
      catchError(error => {
        this.logger.error(`Failed to reject leave: ${error.message}`);
        return throwError(() => new Error(error.error?.message || 'Failed to reject leave'));
      })
    );
  }

  cancelLeave(leaveId: string): Observable<Leave> {
    this.logger.info(`Cancelling leave: ${leaveId}`);
    return this.http.post<Leave>(`${this.apiUrl}/cancel/${leaveId}`, {}).pipe(
      catchError(error => {
        this.logger.error(`Failed to cancel leave: ${error.message}`);
        return throwError(() => new Error('Failed to cancel leave'));
      })
    );
  }
}
