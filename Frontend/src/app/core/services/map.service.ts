// services/map.service.ts
import { Injectable } from '@angular/core';
import * as L from 'leaflet';

@Injectable({
    providedIn: 'root'
})
export class MapService {
    private map!: L.Map;
    private startMarker!: L.Marker;
    private destinationMarker!: L.Marker;
    private startLocation: L.LatLng | null = null;
    private destinationLocation: L.LatLng | null = null;
    private routePolyline: L.Polyline | null = null;
    private startAddress: string = '';
    private destinationAddress: string = '';

    initMap(elementId: string, center: L.LatLngExpression = [34.0209, -6.8416]): L.Map {
        // Performance optimization: use canvas renderer
        this.map = L.map(elementId, {
            preferCanvas: true,
            zoomControl: true,
            attributionControl: true,
            fadeAnimation: false,
            zoomAnimation: true,
            markerZoomAnimation: false
        }).setView(center, 13);

        // Optimized tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
            minZoom: 3,
            updateWhenIdle: true,
            updateWhenZooming: false,
            keepBuffer: 2
        }).addTo(this.map);

        this.map.on('click', (e: L.LeafletMouseEvent) => {
            this.handleMapClick(e.latlng);
        });

        setTimeout(() => {
            this.map.invalidateSize();
        }, 100);

        return this.map;
    }

    private handleMapClick(latlng: L.LatLng): void {
        if (!this.startLocation) {
            this.setStartLocation(latlng);
        } else if (!this.destinationLocation) {
            this.setDestinationLocation(latlng);
        } else {
            this.clearMarkers();
            this.setStartLocation(latlng);
        }
    }

    private setStartLocation(latlng: L.LatLng): void {
        this.startLocation = latlng;
        this.startMarker = L.marker(latlng, {
            icon: this.createCustomIcon('green', 'S')
        }).addTo(this.map)
            .bindPopup('Start Location')
            .openPopup();
    }

    private setDestinationLocation(latlng: L.LatLng): void {
        this.destinationLocation = latlng;
        this.destinationMarker = L.marker(latlng, {
            icon: this.createCustomIcon('red', 'D')
        }).addTo(this.map)
            .bindPopup('Destination')
            .openPopup();

        this.drawRoute();
    }

    private createCustomIcon(color: string, letter: string): L.DivIcon {
        return L.divIcon({
            className: 'custom-marker',
            html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">${letter}</div>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        });
    }

    private drawRoute(): void {
        if (this.startLocation && this.destinationLocation) {
            if (this.routePolyline) {
                this.map.removeLayer(this.routePolyline);
            }

            this.routePolyline = L.polyline([
                [this.startLocation.lat, this.startLocation.lng],
                [this.destinationLocation.lat, this.destinationLocation.lng]
            ], {
                color: '#3b82f6',
                weight: 3,
                opacity: 0.7,
                smoothFactor: 1
            }).addTo(this.map);

            const bounds = L.latLngBounds([this.startLocation, this.destinationLocation]);
            this.map.fitBounds(bounds, {
                padding: [30, 30],
                animate: false
            });
        }
    }

    clearMarkers(): void {
        if (this.startMarker) this.map.removeLayer(this.startMarker);
        if (this.destinationMarker) this.map.removeLayer(this.destinationMarker);
        if (this.routePolyline) this.map.removeLayer(this.routePolyline);

        this.startLocation = null;
        this.destinationLocation = null;
        this.startMarker = null as any;
        this.destinationMarker = null as any;
        this.routePolyline = null;
        this.startAddress = '';
        this.destinationAddress = '';
    }

    getStartLocation(): L.LatLng | null {
        return this.startLocation;
    }

    getDestinationLocation(): L.LatLng | null {
        return this.destinationLocation;
    }

    searchAddress(query: string): Promise<any> {
        return fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`)
            .then(response => response.json());
    }

    setStartLocationExternal(latlng: L.LatLng, address?: string): void {
        if (this.startMarker) {
            this.map.removeLayer(this.startMarker);
        }
        this.setStartLocation(latlng);
        if (address) {
            this.startAddress = address;
        } else {
            this.reverseGeocode(latlng).then(addr => {
                this.startAddress = addr;
            });
        }
    }

    setDestinationLocationExternal(latlng: L.LatLng, address?: string): void {
        if (this.destinationMarker) {
            this.map.removeLayer(this.destinationMarker);
        }
        this.setDestinationLocation(latlng);
        if (address) {
            this.destinationAddress = address;
        } else {
            this.reverseGeocode(latlng).then(addr => {
                this.destinationAddress = addr;
            });
        }
    }

    async reverseGeocode(latlng: L.LatLng): Promise<string> {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}`
            );
            const data = await response.json();
            return data.display_name || '';
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            return '';
        }
    }

    async getCityName(latlng: L.LatLng): Promise<string> {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}`
            );
            const data = await response.json();

            const address = data.address;
            return address?.city || address?.town || address?.village ||
                address?.municipality || address?.county ||
                data.display_name?.split(',')[0] || '';
        } catch (error) {
            console.error('Error getting city name:', error);
            return '';
        }
    }

    getStartAddress(): string {
        return this.startAddress;
    }

    getDestinationAddress(): string {
        return this.destinationAddress;
    }

    centerMap(latlng: L.LatLng, zoom: number = 13): void {
        if (this.map) {
            this.map.setView(latlng, zoom, { animate: false });
        }
    }
}