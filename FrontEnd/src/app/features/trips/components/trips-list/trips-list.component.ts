import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TripService } from '../../../../core/services/trip.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';
import { Trip } from '../../../../core/models/trip.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-trips-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container mt-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2><i class="fa fa-car me-2"></i>Available Trips</h2>
        <a routerLink="/trips/create" class="btn btn-primary" *ngIf="isCurrentUserDriver()">
          <i class="fa fa-plus me-2"></i>Post a Trip
        </a>
      </div>

      <!-- Search Section -->
      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-5">
              <div class="input-group">
                <span class="input-group-text"><i class="fa fa-map-marker-alt"></i></span>
                <input type="text" class="form-control" placeholder="Departure City" [(ngModel)]="searchDepart">
              </div>
            </div>
            <div class="col-md-5">
              <div class="input-group">
                <span class="input-group-text"><i class="fa fa-flag-checkered"></i></span>
                <input type="text" class="form-control" placeholder="Arrival City" [(ngModel)]="searchArrivee">
              </div>
            </div>
            <div class="col-md-2">
              <button class="btn btn-outline-primary w-100" (click)="search()">
                <i class="fa fa-search me-2"></i>Search
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Trips List -->
      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
      } @else if (trips().length === 0) {
        <div class="alert alert-info text-center" role="alert">
          <i class="fa fa-info-circle me-2"></i>No trips found. Be the first to post one!
        </div>
      } @else {
        <div class="row">
          @for (trip of trips(); track trip.id) {
            <div class="col-md-6 col-lg-4 mb-4">
              <div class="card h-100 shadow-sm hover-card">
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
                  </div>

                  <div class="d-flex align-items-center mt-3 pt-3 border-top">
                    <div class="avatar-circle me-2">
                      {{ trip.conducteur?.nom?.charAt(0) || 'D' }}
                    </div>
                    <div>
                      <small class="d-block text-muted">Driver</small>
                      <strong>{{ trip.conducteur?.prenom }} {{ trip.conducteur?.nom }}</strong>
                    </div>
                  </div>
                </div>
                <div class="card-footer bg-transparent border-top-0 pb-3">
                  @if (isDriver(trip)) {
                    <button class="btn btn-secondary w-100" disabled>
                      <i class="fa fa-user-circle me-2"></i>Your Trip
                    </button>
                  } @else if (isReserved(trip)) {
                    <button class="btn btn-danger w-100" (click)="cancelReservation(trip)">
                      <i class="fa fa-times-circle me-2"></i>Cancel Reservation
                    </button>
                  } @else {
                    <button class="btn btn-primary w-100" (click)="reserve(trip)" [disabled]="trip.placesDisponibles === 0">
                      <i class="fa fa-check-circle me-2"></i>Reserve
                    </button>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .hover-card {
      transition: transform 0.2s;
    }
    .hover-card:hover {
      transform: translateY(-5px);
    }
    .avatar-circle {
      width: 40px;
      height: 40px;
      background-color: #e9ecef;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      color: #495057;
    }
  `]
})
export class TripsListComponent implements OnInit {
  trips = signal<Trip[]>([]);
  loading = signal(false);
  searchDepart = '';
  searchArrivee = '';
  myReservations = signal<any[]>([]);

  constructor(
    private tripService: TripService,
    private reservationService: ReservationService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
    this.loadTrips();
    this.loadMyReservations();
  }

  loadTrips() {
    this.loading.set(true);
    this.tripService.getAllTrips().subscribe({
      next: (data) => {
        this.trips.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading trips', err);
        this.loading.set(false);
      }
    });
  }

  search() {
    if (!this.searchDepart && !this.searchArrivee) {
      this.loadTrips();
      return;
    }

    this.loading.set(true);
    // Allow search with either departure or arrival (or both)
    this.tripService.searchTrips(
      this.searchDepart || undefined, 
      this.searchArrivee || undefined
    ).subscribe({
      next: (data) => {
        this.trips.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error searching trips', err);
        this.loading.set(false);
      }
    });
  }

  reserve(trip: Trip) {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      if (confirm('You need to be logged in to reserve a trip. Would you like to go to the login page?')) {
        this.router.navigate(['/auth/login'], { queryParams: { returnUrl: '/trips' } });
      }
      return;
    }

    if (confirm('Do you want to reserve a seat for ' + trip.villeDepart + ' to ' + trip.villeArrivee + '?')) {
      this.reservationService.bookTrip(currentUser.id, trip.id!).subscribe({
        next: () => {
          alert('Reservation successful!');
          this.loadTrips();
          this.loadMyReservations();
        },
        error: (err) => {
          console.error('Reservation failed', err);
          const errorMessage = err.error?.message || err.message || JSON.stringify(err.error) || 'Unknown error';
          alert('Reservation failed: ' + errorMessage);
        }
      });
    }
  }

  loadMyReservations() {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return;

    this.reservationService.getMyReservations(currentUser.id).subscribe({
      next: (data) => {
        this.myReservations.set(data);
      },
      error: (err) => {
        console.error('Error loading reservations', err);
      }
    });
  }

  isDriver(trip: Trip): boolean {
    const currentUser = this.authService.getCurrentUser();
    return currentUser?.id === trip.conducteur?.id;
  }

  isReserved(trip: Trip): boolean {
    return this.myReservations().some(res => res.trajet?.id === trip.id && res.etat !== 'CANCELLED');
  }

  getReservationId(trip: Trip): number | undefined {
    const reservation = this.myReservations().find(res => res.trajet?.id === trip.id && res.etat !== 'CANCELLED');
    return reservation?.id;
  }

  cancelReservation(trip: Trip) {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.router.navigate(['/auth/login']);
      return;
    }

    const reservationId = this.getReservationId(trip);
    if (!reservationId) {
      alert('Reservation not found');
      return;
    }

    if (confirm('Do you want to cancel your reservation for ' + trip.villeDepart + ' to ' + trip.villeArrivee + '?')) {
      this.reservationService.cancelReservation(currentUser.id, reservationId).subscribe({
        next: () => {
          alert('Reservation cancelled successfully!');
          this.loadTrips();
          this.loadMyReservations();
        },
        error: (err) => {
          console.error('Cancellation failed', err);
          const errorMessage = err.error?.message || err.message || JSON.stringify(err.error) || 'Unknown error';
          alert('Cancellation failed: ' + errorMessage);
        }
      });
    }
  }

  isCurrentUserDriver(): boolean {
    const currentUser = this.authService.getCurrentUser();
    return currentUser?.userType === 'DRIVER';
  }
}
