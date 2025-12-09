import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { SignupRequest } from '../../../../core/models/user.model';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="signup-container">
      <div class="container-fluid h-100">
        <div class="row h-100">
          <!-- Left Side - Branding -->
          <div class="col-lg-5 d-none d-lg-flex bg-gradient-primary align-items-center justify-content-center text-white p-5">
            <div class="text-center animate-fade-up">
              <i class="fa fa-users fa-5x mb-4 opacity-90"></i>
              <h1 class="display-5 fw-bold mb-3">Join Our Community</h1>
              <p class="lead">Start your carpooling journey today</p>
            </div>
          </div>

          <!-- Right Side - Signup Form -->
          <div class="col-lg-7 d-flex align-items-center justify-content-center p-4">
            <div class="signup-form-container animate-fade-up delay-100">
              <div class="text-center mb-3">
                <h3 class="fw-bold mb-1">Create Account</h3>
                <small class="text-muted">Sign up to start sharing rides</small>
              </div>
              
              @if (errorMessage()) {
                <div class="alert alert-danger alert-dismissible">
                  <i class="fa fa-exclamation-circle me-2"></i>{{ errorMessage() }}
                  <button type="button" class="btn-close" (click)="errorMessage.set('')"></button>
                </div>
              }
              
              @if (successMessage()) {
                <div class="alert alert-success">
                  <i class="fa fa-check-circle me-2"></i>{{ successMessage() }}
                </div>
              }
              
              <form [formGroup]="signupForm" (ngSubmit)="onSubmit()">
                <!-- Role Selection -->
                <div class="mb-3">
                  <label class="form-label fw-semibold small">I want to join as:</label>
                  <div class="d-flex gap-2">
                    <input type="radio" class="btn-check" formControlName="userType" value="PASSENGER" id="passenger">
                    <label class="btn btn-outline-primary btn-sm flex-fill py-1" for="passenger">
                      <i class="fa fa-user me-1"></i>
                      <small><strong>Passenger</strong></small>
                    </label>
                    
                    <input type="radio" class="btn-check" formControlName="userType" value="DRIVER" id="driver">
                    <label class="btn btn-outline-primary btn-sm flex-fill py-1" for="driver">
                      <i class="fa fa-car me-1"></i>
                      <small><strong>Driver</strong></small>
                    </label>
                  </div>
                </div>
                
                <div class="row">
                  <div class="col-6 mb-2">
                    <label class="form-label small">First Name</label>
                    <input type="text" formControlName="prenom" class="form-control form-control-sm" [class.is-invalid]="prenom.invalid && prenom.touched">
                    @if (prenom.invalid && prenom.touched) {
                      <div class="invalid-feedback">Required</div>
                    }
                  </div>
                  
                  <div class="col-6 mb-2">
                    <label class="form-label small">Last Name</label>
                    <input type="text" formControlName="nom" class="form-control form-control-sm" [class.is-invalid]="nom.invalid && nom.touched">
                    @if (nom.invalid && nom.touched) {
                      <div class="invalid-feedback">Required</div>
                    }
                  </div>
                </div>
                
                <div class="mb-2">
                  <label class="form-label small">Email</label>
                  <input type="email" formControlName="email" class="form-control form-control-sm" placeholder="your@email.com" [class.is-invalid]="email.invalid && email.touched">
                  @if (email.invalid && email.touched) {
                    <div class="invalid-feedback">Valid email required</div>
                  }
                </div>
                
                <div class="mb-2">
                  <label class="form-label small">Phone</label>
                  <input type="tel" formControlName="telephone" class="form-control form-control-sm" placeholder="0612345678" [class.is-invalid]="telephone.invalid && telephone.touched">
                  @if (telephone.invalid && telephone.touched) {
                    <div class="invalid-feedback">10 digits required</div>
                  }
                </div>
                
                <div class="mb-2">
                  <label class="form-label small">Password</label>
                  <input type="password" formControlName="password" class="form-control form-control-sm" [class.is-invalid]="password.invalid && password.touched">
                  @if (password.invalid && password.touched) {
                    <div class="invalid-feedback">Min 8 characters</div>
                  }
                </div>
                
                <div class="mb-3">
                  <label class="form-label small">Confirm Password</label>
                  <input type="password" formControlName="confirmPassword" class="form-control form-control-sm" [class.is-invalid]="(confirmPassword.invalid || signupForm.errors?.['passwordMismatch']) && confirmPassword.touched">
                  @if (confirmPassword.touched && signupForm.errors?.['passwordMismatch']) {
                    <div class="invalid-feedback d-block">Passwords don't match</div>
                  }
                </div>
                
                <div class="form-check mb-3">
                  <input type="checkbox" class="form-check-input" id="terms" formControlName="termsAccepted">
                  <label class="form-check-label small" for="terms">
                    I agree to the <a href="#" class="text-primary">Terms</a>
                  </label>
                </div>
                
                <button type="submit" class="btn btn-primary w-100 rounded-pill hover-lift mb-2" [disabled]="signupForm.invalid || loading()">
                  @if (loading()) {
                    <span class="spinner-border spinner-border-sm me-2"></span>Creating...
                  } @else {
                    <i class="fa fa-user-plus me-2"></i>Create Account
                  }
                </button>
              </form>
              
              <div class="text-center mt-2 pt-2 border-top">
                <small class="text-muted">
                  Already have an account? 
                  <a routerLink="/auth/login" class="text-primary fw-semibold text-decoration-none">Sign In</a>
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .signup-container {
      height: 100vh;
      background-color: #f8f9fa;
      display: flex;
      align-items: center;
      overflow-y: auto;
    }

    .container-fluid {
      flex: 1;
    }

    .bg-gradient-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .signup-form-container {
      width: 100%;
      max-width: 480px;
      background: white;
      padding: 1.5rem;
      border-radius: 1.5rem;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    }

    .btn-check:checked + .btn-outline-primary {
      background-color: #667eea;
      border-color: #667eea;
      color: white;
    }

    .hover-lift:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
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
  `]
})
export class SignupComponent implements OnInit {
  signupForm!: FormGroup;
  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.signupForm = this.fb.group({
      userType: ['PASSENGER', Validators.required],
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      termsAccepted: [false, Validators.requiredTrue]
    }, { validators: this.passwordMatchValidator });
  }

  get nom() { return this.signupForm.get('nom')!; }
  get prenom() { return this.signupForm.get('prenom')!; }
  get email() { return this.signupForm.get('email')!; }
  get telephone() { return this.signupForm.get('telephone')!; }
  get password() { return this.signupForm.get('password')!; }
  get confirmPassword() { return this.signupForm.get('confirmPassword')!; }
  get termsAccepted() { return this.signupForm.get('termsAccepted')!; }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.signupForm.valid) {
      this.loading.set(true);
      this.errorMessage.set('');
      this.successMessage.set('');

      const signupData: SignupRequest = {
        nom: this.signupForm.value.nom,
        prenom: this.signupForm.value.prenom,
        email: this.signupForm.value.email,
        telephone: this.signupForm.value.telephone,
        password: this.signupForm.value.password,
        userType: this.signupForm.value.userType
      };

      this.authService.signup(signupData).subscribe({
        next: () => {
          this.loading.set(false);
          this.successMessage.set('Account created! Redirecting...');
          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 2000);
        },
        error: (error: any) => {
          this.loading.set(false);
          const message = error.error?.message || 'Signup failed. Please try again.';
          this.errorMessage.set(message);
          console.error('Signup error:', error);
        }
      });
    }
  }
}
