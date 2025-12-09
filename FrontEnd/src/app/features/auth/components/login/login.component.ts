

import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="login-container">
      <div class="container-fluid h-100">
        <div class="row h-100">
          <!-- Left Side - Branding -->
          <div class="col-lg-6 d-none d-lg-flex bg-gradient-primary align-items-center justify-content-center text-white p-5">
            <div class="text-center animate-fade-up">
              <i class="fa fa-car fa-5x mb-4 opacity-90"></i>
              <h1 class="display-4 fw-bold mb-3">Welcome Back!</h1>
              <p class="lead mb-4">Continue your journey with thousands of travelers</p>
              <div class="d-flex justify-content-center gap-4 mt-5">
                <div class="stat-box">
                  <h3 class="fw-bold mb-0">10k+</h3>
                  <small class="opacity-75">Users</small>
                </div>
                <div class="stat-box">
                  <h3 class="fw-bold mb-0">50k+</h3>
                  <small class="opacity-75">Trips</small>
                </div>
                <div class="stat-box">
                  <h3 class="fw-bold mb-0">4.8/5</h3>
                  <small class="opacity-75">Rating</small>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Side - Login Form -->
          <div class="col-lg-6 d-flex align-items-center justify-content-center p-4">
            <div class="login-form-container animate-fade-up delay-100">
              <div class="text-center mb-4">
                <h2 class="fw-bold mb-2">Sign In</h2>
                <p class="text-muted">Enter your credentials to access your account</p>
              </div>
              
              @if (errorMessage()) {
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                  <i class="fa fa-exclamation-circle me-2"></i>
                  {{ errorMessage() }}
                  <button type="button" class="btn-close" (click)="errorMessage.set('')"></button>
                </div>
              }
              
              <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
                <div class="mb-4">
                  <label for="email" class="form-label fw-semibold">
                    <i class="fa fa-envelope me-2 text-primary"></i>Email Address
                  </label>
                  <input 
                    type="email" 
                    id="email" 
                    formControlName="email" 
                    class="form-control form-control-lg"
                    [class.is-invalid]="email.invalid && email.touched"
                    placeholder="your@email.com">
                  @if (email.invalid && email.touched) {
                    <div class="invalid-feedback">
                      @if (email.errors?.['required']) {
                        Email is required
                      }
                      @if (email.errors?.['email']) {
                        Please enter a valid email
                      }
                    </div>
                  }
                </div>
                
                <div class="mb-4">
                  <label for="password" class="form-label fw-semibold">
                    <i class="fa fa-lock me-2 text-primary"></i>Password
                  </label>
                  <div class="input-group input-group-lg">
                    <input 
                      [type]="showPassword() ? 'text' : 'password'" 
                      id="password" 
                      formControlName="password" 
                      class="form-control"
                      [class.is-invalid]="password.invalid && password.touched"
                      placeholder="Enter your password">
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      (click)="togglePassword()">
                      <i class="fa" [class.fa-eye]="!showPassword()" [class.fa-eye-slash]="showPassword()"></i>
                    </button>
                  </div>
                  @if (password.invalid && password.touched) {
                    <div class="text-danger small mt-1">
                      @if (password.errors?.['required']) {
                        Password is required
                      }
                      @if (password.errors?.['minlength']) {
                        Password must be at least 6 characters
                      }
                    </div>
                  }
                </div>
                
                <button 
                  type="submit" 
                  class="btn btn-primary btn-lg w-100 rounded-pill shadow-sm hover-lift mb-3"
                  [disabled]="loginForm.invalid || loading()">
                  @if (loading()) {
                    <span class="spinner-border spinner-border-sm me-2" role="status"></span>
                    Signing in...
                  } @else {
                    <i class="fa fa-sign-in-alt me-2"></i>
                    Sign In
                  }
                </button>
              </form>
              
              <div class="text-center mt-4 pt-4 border-top">
                <p class="text-muted mb-0">
                  Don't have an account? 
                  <a routerLink="/auth/signup" class="text-primary fw-semibold text-decoration-none hover-underline">
                    Create Account
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      height: 100vh;
      background-color: #f8f9fa;
      display: flex;
      align-items: center;
    }

    .container-fluid {
      flex: 1;
    }

    .bg-gradient-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      position: relative;
      overflow: hidden;
    }

    .bg-gradient-primary::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      opacity: 0.1;
    }

    .login-form-container {
      width: 100%;
      max-width: 450px;
      background: white;
      padding: 2.5rem;
      border-radius: 1.5rem;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    }

    .stat-box {
      text-align: center;
      padding: 1rem;
    }

    .form-control:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.15);
    }

    .hover-lift {
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .hover-lift:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }

    .hover-underline {
      position: relative;
    }

    .hover-underline::after {
      content: '';
      position: absolute;
      width: 0;
      height: 2px;
      bottom: -2px;
      left: 0;
      background-color: #667eea;
      transition: width 0.3s ease;
    }

    .hover-underline:hover::after {
      width: 100%;
    }

    .animate-fade-up {
      animation: fadeUp 0.6s ease-out;
    }

    .delay-100 {
      animation-delay: 0.1s;
      opacity: 0;
      animation-fill-mode: forwards;
    }

    @keyframes fadeUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 991px) {
      .login-form-container {
        margin-top: 2rem;
        margin-bottom: 2rem;
      }
    }
  `]
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  showPassword = signal(false);
  loading = signal(false);
  errorMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get email() {
    return this.loginForm.get('email')!;
  }

  get password() {
    return this.loginForm.get('password')!;
  }

  togglePassword(): void {
    this.showPassword.update(val => !val);
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.loading.set(true);
      this.errorMessage.set('');

      this.authService.login(this.loginForm.value).subscribe({
        next: () => {
          this.loading.set(false);
          console.log('Login successful');
          this.router.navigate(['/dashboard']);
        },
        error: (error: any) => {
          this.loading.set(false);
          const message = error.error?.message || 'Login failed. Please check your credentials.';
          this.errorMessage.set(message);
          console.error('Login error:', error);
        }
      });
    }
  }
}
