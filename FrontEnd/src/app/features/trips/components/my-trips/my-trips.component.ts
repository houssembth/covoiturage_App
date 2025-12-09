import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TripService } from '../../../../core/services/trip.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Trip } from '../../../../core/models/trip.model';

@Component({
  selector: 'app-my-trips',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container mt-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2><i class="fa fa-steering-wheel me-2"></i>My Trips</h2>
        <a routerLink="/trips/create" class="btn btn-primary">
          <i class="fa fa-plus me-2"></i>Post New Trip
        </a>
      </div>

      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
      } @else if (trips().length === 0) {
        <div class="text-center py-5">
          <div class="mb-3">
            <i class="fa fa-road fa-3x text-muted"></i>
          </div>
          <h3>No trips posted yet</h3>
          <p class="text-muted">You haven't created any trips. Share your journey today!</p>
          <a routerLink="/trips/create" class="btn btn-outline-primary mt-2">
            Create Your First Trip
          </a>
        </div>
      } @else {
        <div class="row">
          @for (trip of trips(); track trip.id) {
            <div class="col-md-6 col-lg-4 mb-4">
              <div class="card h-100 shadow-sm">
                <div class="card-body">
                  <div class="d-flex justify-content-between mb-3">
                    <h5 class="card-title text-primary mb-0">
                      {{ trip.villeDepart }} <i class="fa fa-arrow-right mx-2 text-muted"></i> {{ trip.villeArrivee }}
                    </h5>
                    <span class="badge bg-success rounded-pill">{{ trip.prixParPlace | currency:'EUR' }}</span>
                  </div>
                  
                  <div class="mb-3">
                    <div class="text-muted mb-2">
                      <i class="fa fa-calendar-alt me-2"></i>{{ trip.dateHeure | date:'medium' }}
                    </div>
                    <div class="text-muted">
                      <i class="fa fa-chair me-2"></i>{{ trip.placesDisponibles }} seats left
                    </div>
                    <div class="mt-2">
                        <span class="badge" [ngClass]="getStatusClass(trip.statut)">
                            {{ trip.statut || 'PENDING' }}
                        </span>
                    </div>
                  </div>
                </div>
                <div class="card-footer bg-transparent border-top-0 pb-3">
                  <div class="d-flex gap-2">
                    <button class="btn btn-outline-primary flex-grow-1" (click)="editTrip(trip)">
                      <i class="fa fa-edit me-2"></i>Edit
                    </button>
                    <button class="btn btn-outline-danger flex-grow-1" (click)="cancelTrip(trip)">
                      <i class="fa fa-trash-alt me-2"></i>Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .badge.PENDING { background-color: #ffc107; color: #000; }
    .badge.CONFIRMED { background-color: #28a745; color: #fff; }
    .badge.CANCELLED { background-color: #dc3545; color: #fff; }
  `]
})
export class MyTripsComponent implements OnInit {
  trips = signal<Trip[]>([]);
  loading = signal(false);

  constructor(
    private tripService: TripService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadMyTrips();
  }

  loadMyTrips() {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return;

    this.loading.set(true);
    this.tripService.getTripsByDriver(currentUser.id).subscribe({
      next: (data) => {
        this.trips.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading my trips', err);
        this.loading.set(false);
      }
    });
  }

  getStatusClass(status?: string): string {
    return status || 'PENDING';
  }

  editTrip(trip: Trip) {
    this.router.navigate(['/trips/edit', trip.id]);
  }

  cancelTrip(trip: Trip) {
    if (confirm(`Are you sure you want to cancel the trip from ${trip.villeDepart} to ${trip.villeArrivee}? This action cannot be undone.`)) {
      this.tripService.deleteTrip(trip.id!).subscribe({
        next: () => {
          alert('Trip cancelled successfully');
          this.loadMyTrips();
        },
        error: (err) => {
          console.error('Error cancelling trip', err);
          alert('Failed to cancel trip. Please try again.');
        }
      });
    }
  }
}
