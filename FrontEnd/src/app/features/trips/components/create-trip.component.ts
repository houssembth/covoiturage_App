import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { TripService } from '../../../core/services/trip.service';
import { AuthService } from '../../../core/services/auth.service';
import { CreateTripRequest } from '../../../core/models/trip.model';
import { VehicleService, Vehicle } from '../../../core/services/vehicle.service';

@Component({
  selector: 'app-create-trip',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="create-trip-container py-5">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-lg-8">
            <!-- Access Denied for Non-Drivers -->
            @if (currentUser() && currentUser()!.userType !== 'DRIVER') {
              <div class="text-center">
                <div class="card border-0 shadow-lg rounded-4 p-5">
                  <i class="fa fa-user-slash fa-4x text-warning mb-4"></i>
                  <h2 class="fw-bold mb-3">Drivers Only</h2>
                  <p class="text-muted lead mb-4">
                    Only drivers can create trips. If you want to offer rides, 
                    please create a driver account.
                  </p>
                  <div class="d-flex gap-3 justify-content-center">
                    <a routerLink="/trips" class="btn btn-primary btn-lg px-5 rounded-pill">
                      <i class="fa fa-search me-2"></i>Browse Trips
                    </a>
                  </div>
                </div>
              </div>
            } @else {
              <div class="text-center mb-4">
                <i class="fa" [class.fa-plus-circle]="!isEditing()" [class.fa-edit]="isEditing()" class="fa-3x text-primary mb-3"></i>
                <h2 class="fw-bold">{{ isEditing() ? 'Edit Trip' : 'Create New Trip' }}</h2>
                <p class="text-muted">{{ isEditing() ? 'Update your trip details' : 'Share your journey and help others travel' }}</p>
              </div>

            <div class="card border-0 shadow-lg rounded-4">
              <div class="card-body p-4 p-md-5">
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

                <form [formGroup]="tripForm" (ngSubmit)="onSubmit()">
                  <!-- Route -->
                  <div class="section-header mb-3">
                    <h5 class="fw-bold text-primary"><i class="fa fa-route me-2"></i>Route Details</h5>
                  </div>
                  
                  <div class="row g-3 mb-4">
                    <div class="col-md-6">
                      <label class="form-label fw-semibold">
                        <i class="fa fa-map-marker-alt me-2 text-success"></i>From
                      </label>
                      <input type="text" formControlName="villeDepart" class="form-control form-control-lg"
                        placeholder="Departure city" [class.is-invalid]="villeDepart.invalid && villeDepart.touched"
                        [readonly]="isEditing()">
                      @if (villeDepart.invalid && villeDepart.touched) {
                        <div class="invalid-feedback">Required</div>
                      }
                    </div>

                    <div class="col-md-6">
                      <label class="form-label fw-semibold">
                        <i class="fa fa-flag-checkered me-2 text-danger"></i>To
                      </label>
                      <input type="text" formControlName="villeArrivee" class="form-control form-control-lg"
                        placeholder="Arrival city" [class.is-invalid]="villeArrivee.invalid && villeArrivee.touched"
                        [readonly]="isEditing()">
                      @if (villeArrivee.invalid && villeArrivee.touched) {
                        <div class="invalid-feedback">Required</div>
                      }
                    </div>
                  </div>

                  <!-- Schedule -->
                  <div class="section-header mb-3 mt-4">
                    <h5 class="fw-bold text-primary"><i class="fa fa-clock me-2"></i>Schedule</h5>
                  </div>
                  
                  <div class="mb-4">
                    <label class="form-label fw-semibold">
                      <i class="fa fa-calendar me-2"></i>Date & Time
                    </label>
                    <input type="datetime-local" formControlName="dateHeure" class="form-control form-control-lg"
                      [min]="minDateTime" [class.is-invalid]="dateHeure.invalid && dateHeure.touched"
                      [readonly]="isEditing()">
                    @if (dateHeure.invalid && dateHeure.touched) {
                      <div class="invalid-feedback">Future date required</div>
                    }
                  </div>

                  <!-- Vehicle Selection -->
                  <div class="section-header mb-3 mt-4">
                    <h5 class="fw-bold text-primary"><i class="fa fa-car me-2"></i>Vehicle</h5>
                  </div>
                  
                  <div class="mb-4">
                    <label class="form-label fw-semibold">
                      <i class="fa fa-car-side me-2"></i>Select Your Vehicle
                    </label>
                    @if (loadingVehicles()) {
                      <div class="text-muted">
                        <span class="spinner-border spinner-border-sm me-2"></span>Loading vehicles...
                      </div>
                    } @else if (vehicles().length === 0) {
                      <div class="alert alert-warning">
                        <i class="fa fa-exclamation-triangle me-2"></i>
                        You need to add a vehicle first. 
                        <a href="/vehicles" class="alert-link">Go to Vehicle Management</a>
                      </div>
                    } @else {
                      <select formControlName="voitureId" class="form-select form-select-lg"
                        [class.is-invalid]="voitureId.invalid && voitureId.touched">
                        <option value="">Choose a vehicle...</option>
                        @for (vehicle of vehicles(); track vehicle.id) {
                          <option [value]="vehicle.id">
                            {{ vehicle.marque }} {{ vehicle.modele }} - {{ vehicle.immatriculation }} ({{ vehicle.nombrePlaces }} seats)
                          </option>
                        }
                      </select>
                      @if (voitureId.invalid && voitureId.touched) {
                        <div class="invalid-feedback">Please select a vehicle</div>
                      }
                    }
                  </div>

                  <!-- Capacity & Price -->
                  <div class="section-header mb-3 mt-4">
                    <h5 class="fw-bold text-primary"><i class="fa fa-cog me-2"></i>Capacity & Price</h5>
                  </div>
                  
                  <div class="row g-3 mb-4">
                    <div class="col-md-6">
                      <label class="form-label fw-semibold">
                        <i class="fa fa-users me-2"></i>Available Seats
                      </label>
                      <input type="number" formControlName="placesDisponibles" class="form-control form-control-lg"
                        min="1" placeholder="1" [class.is-invalid]="placesDisponibles.invalid && placesDisponibles.touched">
                      @if (placesDisponibles.invalid && placesDisponibles.touched) {
                        <div class="invalid-feedback">Min 1 seat</div>
                      }
                    </div>

                    <div class="col-md-6">
                      <label class="form-label fw-semibold">
                        <i class="fa fa-euro-sign me-2"></i>Price per Seat (€)
                      </label>
                      <input type="number" formControlName="prixParPlace" class="form-control form-control-lg"
                        min="0" step="0.01" placeholder="0.00" [class.is-invalid]="prixParPlace.invalid && prixParPlace.touched">
                      @if (prixParPlace.invalid && prixParPlace.touched) {
                        <div class="invalid-feedback">Invalid price</div>
                      }
                    </div>
                  </div>

                  <div class="d-flex gap-2 mt-5">
                    <button type="submit" class="btn btn-primary btn-lg px-5 rounded-pill hover-lift"
                      [disabled]="tripForm.invalid || loading()">
                      @if (loading()) {
                        <span class="spinner-border spinner-border-sm me-2"></span>{{ isEditing() ? 'Updating...' : 'Creating...' }}
                      } @else {
                        <i class="fa fa-check me-2"></i>{{ isEditing() ? 'Update Trip' : 'Create Trip' }}
                      }
                    </button>
                    <button type="button" class="btn btn-outline-secondary btn-lg px-4 rounded-pill"
                      (click)="cancel()" [disabled]="loading()">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .create-trip-container {
      min-height: 100vh;
      background: linear-gradient(to bottom, #f8f9fa 0%, #e9ecef 100%);
    }

    .section-header {
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #f0f0f0;
    }

    .hover-lift {
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .hover-lift:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }
  `]
})
export class CreateTripComponent implements OnInit {
  tripForm!: FormGroup;
  loading = signal(false);
  loadingVehicles = signal(false);
  vehicles = signal<Vehicle[]>([]);
  currentUser = signal<any>(null);
  errorMessage = signal('');
  successMessage = signal('');
  minDateTime: string = '';
  isEditing = signal(false);
  tripId = signal<number | null>(null);

  constructor(
    private fb: FormBuilder,
    private tripService: TripService,
    private vehicleService: VehicleService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    // Get current user for role check
    const user = this.authService.getCurrentUser();
    this.currentUser.set(user);

    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    this.minDateTime = now.toISOString().slice(0, 16);

    this.tripForm = this.fb.group({
      villeDepart: ['', Validators.required],
      villeArrivee: ['', Validators.required],
      dateHeure: ['', Validators.required],
      voitureId: ['', Validators.required],
      placesDisponibles: [1, [Validators.required, Validators.min(1)]],
      prixParPlace: [0, [Validators.required, Validators.min(0)]]
    });

    // Check for edit mode
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditing.set(true);
      this.tripId.set(+id);
      // Load vehicles first, then load trip details to ensure vehicle selection works
      this.loadUserVehicles(() => {
        this.loadTripDetails(+id);
      });
    } else {
      // Just load vehicles for create mode
      this.loadUserVehicles();
    }
  }

  loadTripDetails(id: number): void {
    this.loading.set(true);
    this.tripService.getTripById(id).subscribe({
      next: (trip) => {
        this.tripForm.patchValue({
          villeDepart: trip.villeDepart,
          villeArrivee: trip.villeArrivee,
          dateHeure: trip.dateHeure,
          placesDisponibles: trip.placesDisponibles,
          prixParPlace: trip.prixParPlace,
          voitureId: trip.voiture?.id
        });
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading trip', err);
        this.errorMessage.set('Failed to load trip details');
        this.loading.set(false);
      }
    });
  }

  loadUserVehicles(onComplete?: () => void): void {
    this.loadingVehicles.set(true);
    const currentUser = this.authService.getCurrentUser();

    if (!currentUser) {
      this.loadingVehicles.set(false);
      if (onComplete) onComplete();
      return;
    }

    this.vehicleService.getAllVehicles().subscribe({
      next: (vehicles) => {
        const myVehicles = vehicles.filter(v => v.conducteur?.id === currentUser.id);
        this.vehicles.set(myVehicles);
        this.loadingVehicles.set(false);
        if (onComplete) onComplete();
      },
      error: (error) => {
        console.error('Load vehicles error:', error);
        this.loadingVehicles.set(false);
        if (onComplete) onComplete();
      }
    });
  }

  get villeDepart() { return this.tripForm.get('villeDepart')!; }
  get villeArrivee() { return this.tripForm.get('villeArrivee')!; }
  get dateHeure() { return this.tripForm.get('dateHeure')!; }
  get voitureId() { return this.tripForm.get('voitureId')!; }
  get placesDisponibles() { return this.tripForm.get('placesDisponibles')!; }
  get prixParPlace() { return this.tripForm.get('prixParPlace')!; }

  onSubmit(): void {
    if (this.tripForm.invalid) {
      Object.keys(this.tripForm.controls).forEach(key => {
        this.tripForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.errorMessage.set('User not authenticated');
      this.loading.set(false);
      return;
    }

    const formValue = this.tripForm.value;
    
    // Format dateHeure: only append seconds if not already present
    let dateHeure = formValue.dateHeure;
    if (dateHeure && dateHeure.length === 16) {
      // datetime-local format without seconds: yyyy-MM-ddTHH:mm
      dateHeure = dateHeure + ':00';
    }
    
    const tripData: any = {
      villeDepart: formValue.villeDepart,
      villeArrivee: formValue.villeArrivee,
      dateHeure: dateHeure,
      placesDisponibles: formValue.placesDisponibles,
      prixParPlace: formValue.prixParPlace,
      voitureId: parseInt(formValue.voitureId)
    };

    const request = this.isEditing() 
      ? this.tripService.updateTrip(this.tripId()!, tripData)
      : this.tripService.createTrip(tripData);

    request.subscribe({
      next: (trip) => {
        this.loading.set(false);
        this.successMessage.set(this.isEditing() ? 'Trip updated successfully!' : 'Trip created successfully!');
        setTimeout(() => {
          this.router.navigate(['/trips/my-trips']);
        }, 2000);
      },
      error: (error: any) => {
        this.loading.set(false);
        const message = error.error?.message || error.error || (this.isEditing() ? 'Failed to update trip.' : 'Failed to create trip.');
        this.errorMessage.set(message);
        console.error('Trip operation error:', error);
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/dashboard']);
  }
}
