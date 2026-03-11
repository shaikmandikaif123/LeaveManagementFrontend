import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { User, UserLoginRequest, UserSignupRequest, AuthResponse, UserRole } from '../models/user.model';
import { LoggerService } from './logger.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();
  private tokenKey = 'authToken';

  constructor(
    private http: HttpClient,
    private logger: LoggerService
  ) {
    this.logger.info('AuthService initialized');
  }

  login(request: UserLoginRequest): Observable<AuthResponse> {
    this.logger.info(`Login attempt for email: ${request.email}`);
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => this.handleAuthResponse(response)),
      catchError(error => {
        this.logger.error(`Login failed: ${error.message}`);
        return throwError(() => new Error('Invalid credentials'));
      })
    );
  }

  signup(request: UserSignupRequest): Observable<AuthResponse> {
    this.logger.info(`Signup attempt for email: ${request.email}`);
    return this.http.post<AuthResponse>(`${this.apiUrl}/signup`, request).pipe(
      tap(response => {
        this.logger.info(`Signup successful for email: ${request.email}`);
        this.handleAuthResponse(response);
      }),
      catchError(error => {
        this.logger.error(`Signup failed: ${error.message}`);
        return throwError(() => new Error(error.error?.message || 'Signup failed'));
      })
    );
  }

  logout(): void {
    this.logger.info('User logged out');
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isManager(): boolean {
    return this.currentUserSubject.value?.role === UserRole.MANAGER;
  }

  isEmployee(): boolean {
    return this.currentUserSubject.value?.role === UserRole.EMPLOYEE;
  }

  private handleAuthResponse(response: AuthResponse): void {
    localStorage.setItem(this.tokenKey, response.token);
    localStorage.setItem('currentUser', JSON.stringify(response.user));
    this.currentUserSubject.next(response.user);
    this.logger.info(`Auth successful for user: ${response.user.name}`);
  }

  private getUserFromStorage(): User | null {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }
}
