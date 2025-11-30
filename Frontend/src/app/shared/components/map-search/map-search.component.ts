// components/map-search/map-search.component.ts
import { Component, AfterViewInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MapService } from '../../../core/services/map.service';
import * as L from 'leaflet';

export interface LocationSelection {
    startLocation: L.LatLng | null;
    destinationLocation: L.LatLng | null;
    startCity: string;
    destinationCity: string;
}

@Component({
    selector: 'app-map-search',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './map-search.component.html',
    styleUrls: ['./map-search.component.css']
})
export class MapSearchComponent implements AfterViewInit {
    startAddress: string = '';
    destinationAddress: string = '';
    isSearching: boolean = false;

    @Output() locationsChanged = new EventEmitter<LocationSelection>();

    constructor(private mapService: MapService) { }

    ngAfterViewInit() {
        setTimeout(() => {
            this.mapService.initMap('map');
        }, 200);
    }

    async onSearchAddress(type: 'start' | 'destination') {
        const query = type === 'start' ? this.startAddress : this.destinationAddress;

        if (!query) return;

        this.isSearching = true;
        try {
            const results = await this.mapService.searchAddress(query);
            this.isSearching = false;

            if (results && results.length > 0) {
                const location = results[0];
                const latLng = L.latLng(parseFloat(location.lat), parseFloat(location.lon));
                const address = location.display_name;

                if (type === 'start') {
                    this.mapService.setStartLocationExternal(latLng, address);
                } else {
                    this.mapService.setDestinationLocationExternal(latLng, address);
                }

                this.mapService.centerMap(latLng, 13);
                this.emitLocationChange();
            } else {
                alert('Location not found. Please try a different search term.');
            }
        } catch (error) {
            console.error('Error searching address:', error);
            this.isSearching = false;
            alert('Error searching for location. Please try again.');
        }
    }

    clearSearch() {
        this.startAddress = '';
        this.destinationAddress = '';
        this.mapService.clearMarkers();
        this.emitLocationChange();
    }

    private async emitLocationChange() {
        const start = this.mapService.getStartLocation();
        const destination = this.mapService.getDestinationLocation();

        let startCity = '';
        let destinationCity = '';

        if (start) {
            startCity = await this.mapService.getCityName(start);
        }
        if (destination) {
            destinationCity = await this.mapService.getCityName(destination);
        }

        this.locationsChanged.emit({
            startLocation: start,
            destinationLocation: destination,
            startCity,
            destinationCity
        });
    }
}