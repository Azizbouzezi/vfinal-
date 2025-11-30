import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthStore } from '../../../core/state/auth.store';
import { RideService } from '../../../core/services/ride.service';
import { AuthService } from '../../../core/services/auth.service';
import { MapService } from '../../../core/services/map.service';
import { Ride } from '../../../core/models/ride.model';
import { User } from '../../../core/models/user.model';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputComponent } from '../../../shared/components/input/input.component';
import { CardComponent } from '../../../shared/components/card/card.component';
import { MapSearchComponent, LocationSelection } from '../../../shared/components/map-search/map-search.component';
import { forkJoin } from 'rxjs';

/**
 * Passenger Dashboard component
 * Main dashboard for passengers with:
 * - Auto-loaded rides on init
 * - Map-based geolocation search for departure and destination
 * - Search ride form with filters (date, gender)
 * - Ride results with driver info and booking button
 */
@Component({
  selector: 'app-passenger-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ReactiveFormsModule,
    ButtonComponent,
    InputComponent,
    CardComponent,
    MapSearchComponent
  ],
  template: `
    <div class="container mx-auto px-4 py-8 max-w-7xl">
      <!-- Hero Header -->
      <div class="mb-8 text-center">
        <h1 class="text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-400 dark:to-primary-600 bg-clip-text text-transparent mb-3">
          Find Your Perfect Ride
        </h1>
        <p class="text-lg text-gray-600 dark:text-gray-400">
          Welcome back, <span class="font-semibold text-gray-900 dark:text-gray-100">{{ authStore.currentUser()?.name }}</span>! 
          Select your locations on the map below
        </p>
      </div>

      <!-- Map Search Component -->
      <div class="mb-8">
        <app-map-search 
          (locationsChanged)="onLocationsChanged($event)"
        ></app-map-search>
        
        <!-- Additional Filters Card -->
        <div class="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Additional Filters</h3>
          <form [formGroup]="searchForm" (ngSubmit)="searchRides()">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <app-input
                  id="date"
                  label="Travel Date"
                  type="date"
                  formControlName="date"
              />

              <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Driver Gender Preference
                </label>
                <select
                    formControlName="gender"
                    class="w-full px-4 py-2.5 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-gray-100 transition-all"
                >
                  <option value="">Any Gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                </select>
              </div>

              <div class="flex items-end">
                <app-button
                    type="submit"
                    variant="primary"
                    size="lg"
                    [fullWidth]="true"
                    [disabled]="!hasLocations"
                >
                  <svg class="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Search Rides
                </app-button>
              </div>
            </div>

            @if (!hasLocations) {
              <div class="flex items-center gap-3 text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-4 py-3 rounded-lg border border-amber-200 dark:border-amber-800">
                <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
                </svg>
                <span class="font-medium">Please select both start and destination locations on the map to search for rides</span>
              </div>
            }
          </form>
        </div>
      </div>

      <!-- Loading State -->
      @if (loading) {
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12">
          <div class="text-center">
            <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 dark:border-gray-700 dark:border-t-primary-500"></div>
            <p class="text-gray-600 dark:text-gray-400 mt-6 text-lg font-medium">Finding the best rides for you...</p>
          </div>
        </div>
      }

      <!-- Ride Results -->
      @if (!loading) {
        <div class="mb-6">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
              Available Rides
              <span class="ml-2 text-lg font-normal text-gray-500 dark:text-gray-400">({{ rides.length }})</span>
            </h2>
          </div>

          @if (rides.length > 0) {
            <div class="grid grid-cols-1 gap-5">
              @for (ride of rides; track ride.id) {
                <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md border border-gray-200 dark:border-gray-700 p-6 transition-all duration-200 hover:border-primary-300 dark:hover:border-primary-600">
                  <div class="flex items-start justify-between">
                    <div class="flex-1">
                      <!-- Driver Info -->
                      <div class="flex items-center space-x-4 mb-5">
                        <button
                            (click)="viewDriverProfile(ride.driverId)"
                            class="w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-lg hover:from-primary-600 hover:to-primary-800 transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                        >
                          {{ getInitials(getDriverName(ride.driverId)) }}
                        </button>
                        <div>
                          <button
                              (click)="viewDriverProfile(ride.driverId)"
                              class="text-lg font-bold text-gray-900 dark:text-gray-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                          >
                            {{ getDriverName(ride.driverId) }}
                            @if (getDriverInfo(ride.driverId)?.rating) {
                              <span class="inline-flex items-center ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                                ⭐ {{ getDriverInfo(ride.driverId)?.rating?.toFixed(1) }}
                              </span>
                            }
                          </button>
                          <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                            {{ getDriverRideCount(ride.driverId) }} completed rides
                          </p>
                        </div>
                      </div>

                      <!-- Ride Details Grid -->
                      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                          <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Route</p>
                          <p class="font-bold text-gray-900 dark:text-gray-100 flex items-center">
                            {{ ride.departureCity }}
                            <svg class="w-4 h-4 mx-2 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                            </svg>
                            {{ ride.destinationCity }}
                          </p>
                        </div>
                        <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                          <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Departure</p>
                          <p class="font-bold text-gray-900 dark:text-gray-100">
                            {{ ride.departureDate | date:'MMM d, y' }}
                          </p>
                          <p class="text-sm text-gray-600 dark:text-gray-400">
                            at {{ ride.departureTime }}
                          </p>
                        </div>
                        <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                          <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Available Seats</p>
                          <p class="font-bold text-2xl text-primary-600 dark:text-primary-400">
                            {{ ride.availableSeats }}
                          </p>
                        </div>
                      </div>

                      <!-- Vehicle Info -->
                      @if (getDriverInfo(ride.driverId)?.vehicle) {
                        <div class="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
                          <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                          </svg>
                          <span class="text-sm font-semibold text-blue-900 dark:text-blue-100">
                            {{ getDriverInfo(ride.driverId)?.vehicle?.brand }} {{ getDriverInfo(ride.driverId)?.vehicle?.model }}
                          </span>
                          <span class="text-sm text-blue-700 dark:text-blue-300">
                            ({{ getDriverInfo(ride.driverId)?.vehicle?.color }})
                          </span>
                        </div>
                      }
                    </div>

                    <!-- Book Button -->
                    <div class="ml-6">
                      <app-button
                          variant="primary"
                          size="lg"
                          (onClick)="bookRide(ride)"
                      >
                        <svg class="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                        </svg>
                        Book Now
                      </app-button>
                    </div>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12">
              <div class="text-center">
                <svg class="w-20 h-20 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 class="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">No rides found</h3>
                <p class="text-gray-600 dark:text-gray-400 mb-4">We couldn't find any rides matching your search criteria</p>
                <p class="text-sm text-gray-500 dark:text-gray-500">Try adjusting your filters or selecting different locations</p>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: []
})
export class PassengerDashboardComponent implements OnInit {
  @ViewChild(MapSearchComponent) mapSearchComponent!: MapSearchComponent;

  searchForm: FormGroup;
  rides: Ride[] = [];
  loading = false;
  driverCache: Map<string, User> = new Map();
  driverRideCountCache: Map<string, number> = new Map();

  // Location tracking
  selectedStartCity: string = '';
  selectedDestinationCity: string = '';
  hasLocations: boolean = false;

  constructor(
    public authStore: AuthStore,
    private fb: FormBuilder,
    private rideService: RideService,
    private authService: AuthService,
    private mapService: MapService,
    private router: Router
  ) {
    this.searchForm = this.fb.group({
      date: [''],
      gender: ['']
    });
  }

  ngOnInit(): void {
    // Load all rides on initialization
    this.loadAllRides();
  }

  onLocationsChanged(selection: LocationSelection): void {
    this.selectedStartCity = selection.startCity;
    this.selectedDestinationCity = selection.destinationCity;
    this.hasLocations = !!(selection.startLocation && selection.destinationLocation);

    console.log('Locations changed:', {
      start: this.selectedStartCity,
      destination: this.selectedDestinationCity,
      hasLocations: this.hasLocations
    });
  }

  loadAllRides(): void {
    this.loading = true;
    const passenger = this.authStore.currentUser();

    this.rideService.searchRides({
      passengerGender: passenger?.gender
    }).subscribe({
      next: (rides) => {
        this.rides = rides;
        this.loadDriversForRides(rides);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading rides:', error);
        this.loading = false;
      }
    });
  }

  searchRides(): void {
    if (!this.hasLocations) {
      alert('Please select both start and destination locations on the map');
      return;
    }

    this.loading = true;
    const formValue = this.searchForm.value;
    const passenger = this.authStore.currentUser();

    console.log('Searching with cities:', {
      departure: this.selectedStartCity,
      destination: this.selectedDestinationCity
    });

    this.rideService.searchRides({
      departureCity: this.selectedStartCity || undefined,
      destinationCity: this.selectedDestinationCity || undefined,
      date: formValue.date ? new Date(formValue.date) : undefined,
      gender: formValue.gender || undefined,
      passengerGender: passenger?.gender
    }).subscribe({
      next: (rides) => {
        this.rides = rides;
        this.loadDriversForRides(rides);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error searching rides:', error);
        this.loading = false;
      }
    });
  }

  clearFilters(): void {
    this.searchForm.reset({
      date: '',
      gender: ''
    });
    this.mapService.clearMarkers();
    this.selectedStartCity = '';
    this.selectedDestinationCity = '';
    this.hasLocations = false;
    this.loadAllRides();
  }

  loadDriversForRides(rides: Ride[]): void {
    // Get unique driver IDs that aren't already cached
    const driverIds = [...new Set(rides.map(r => r.driverId))]
      .filter(id => !this.driverCache.has(id));

    if (driverIds.length === 0) return;

    // Load all drivers and their ride counts in parallel
    const driverRequests = driverIds.map(id =>
      this.authService.getUserById(id)
    );

    const rideCountRequests = driverIds.map(id =>
      this.rideService.getDriverRides(id)
    );

    forkJoin([
      forkJoin(driverRequests),
      forkJoin(rideCountRequests)
    ]).subscribe({
      next: ([drivers, rideCounts]) => {
        drivers.forEach((driver, index) => {
          this.driverCache.set(driverIds[index], driver);
        });
        rideCounts.forEach((rides, index) => {
          this.driverRideCountCache.set(driverIds[index], rides.length);
        });
      },
      error: (error) => {
        console.error('Error loading drivers:', error);
      }
    });
  }

  getDriverName(driverId: string): string {
    const driver = this.driverCache.get(driverId);
    return driver?.name || driver?.email?.split('@')[0] || 'Loading...';
  }

  getDriverInfo(driverId: string): User | undefined {
    return this.driverCache.get(driverId);
  }

  getDriverRideCount(driverId: string): number {
    return this.driverRideCountCache.get(driverId) || 0;
  }

  viewDriverProfile(driverId: string): void {
    this.router.navigate(['/profile', driverId]);
  }

  bookRide(ride: Ride): void {
    // Navigate to booking page or open booking modal
    this.router.navigate(['/passenger/book-ride', ride.id]);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
}