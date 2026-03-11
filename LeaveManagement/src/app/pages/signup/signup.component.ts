import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LoggerService } from '../../core/services/logger.service';
import { UserRole } from '../../core/models/user.model';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule]
})
export class SignupComponent {
  signupForm: FormGroup;
  loading = false;
  error = '';
  userType: string = 'employee';
  userRoles = Object.values(UserRole);

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private logger: LoggerService
  ) {
    this.userType = this.route.snapshot.queryParams['userType'] || 'employee';
    const initialRole = this.userType === 'manager' ? UserRole.MANAGER : UserRole.EMPLOYEE;
    
    this.signupForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      department: ['', Validators.required],
      role: [initialRole, Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  get name() {
    return this.signupForm.get('name');
  }

  get email() {
    return this.signupForm.get('email');
  }

  get password() {
    return this.signupForm.get('password');
  }

  get confirmPassword() {
    return this.signupForm.get('confirmPassword');
  }

  get department() {
    return this.signupForm.get('department');
  }

  get role() {
    return this.signupForm.get('role');
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.signupForm.invalid) {
      this.error = 'Please fill in all fields correctly';
      return;
    }

    this.loading = true;
    this.error = '';

    this.authService.signup(this.signupForm.value).subscribe({
      next: () => {
        this.logger.info('Signup successful');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.error = error.message || 'Signup failed. Please try again.';
        this.loading = false;
        this.logger.error(`Signup error: ${this.error}`);
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
