import { Coordinates, ProximityBand, Geofence } from '../../types';

export interface ILocationService {
  getCurrentPosition(): Promise<Coordinates>;
  calculateDistance(from: Coordinates, to: Coordinates): number;
  calculateBearing(from: Coordinates, to: Coordinates): number;
  getProximityBand(distanceMeters: number, geofenceRadius: number): ProximityBand;
  checkInsideGeofence(userCoords: Coordinates, geofence: Geofence): boolean;
  getSpeedType(speedKmH: number): 'stationary' | 'walking' | 'transport';
}

class LocationService implements ILocationService {
  // Haversine formula to compute geodesic distance in meters
  public calculateDistance(from: Coordinates, to: Coordinates): number {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (from.lat * Math.PI) / 180;
    const phi2 = (to.lat * Math.PI) / 180;
    const deltaPhi = ((to.lat - from.lat) * Math.PI) / 180;
    const deltaLambda = ((to.lng - from.lng) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c);
  }

  // Calculate compass bearing in degrees (0 = North, 90 = East)
  public calculateBearing(from: Coordinates, to: Coordinates): number {
    const lat1 = (from.lat * Math.PI) / 180;
    const lat2 = (to.lat * Math.PI) / 180;
    const dLon = ((to.lng - from.lng) * Math.PI) / 180;

    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    let brng = Math.atan2(y, x) * (180 / Math.PI);
    brng = (brng + 360) % 360;
    return Math.round(brng);
  }

  // Determine proximity band
  public getProximityBand(distanceMeters: number, geofenceRadius: number): ProximityBand {
    if (distanceMeters <= geofenceRadius) {
      return 'active';
    }
    if (distanceMeters <= 350) {
      return 'nearby';
    }
    if (distanceMeters <= 800) {
      return 'approaching';
    }
    return 'far';
  }

  // Check whether user is within geofence perimeter
  public checkInsideGeofence(userCoords: Coordinates, geofence: Geofence): boolean {
    const dist = this.calculateDistance(userCoords, geofence.coords);
    return dist <= geofence.radius;
  }

  // Determine speed category according to spec (>25km/h = transport, 4-5km/h = walking)
  public getSpeedType(speedKmH: number): 'stationary' | 'walking' | 'transport' {
    if (speedKmH <= 0.5) return 'stationary';
    if (speedKmH > 25) return 'transport';
    return 'walking';
  }

  // HTML5 Geolocation with graceful fallback
  public async getCurrentPosition(): Promise<Coordinates> {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && 'geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            resolve({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            });
          },
          () => {
            // Default demo fallback: San Francisco Market St
            resolve({ lat: 37.7749, lng: -122.4194 });
          },
          { timeout: 5000 }
        );
      } else {
        resolve({ lat: 37.7749, lng: -122.4194 });
      }
    });
  }

  // Interpolate coordinates towards a target by step ratio (e.g. 0.25)
  public stepTowards(current: Coordinates, target: Coordinates, ratio: number = 0.3): Coordinates {
    const lat = current.lat + (target.lat - current.lat) * ratio;
    const lng = current.lng + (target.lng - current.lng) * ratio;
    return {
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
    };
  }

  // Format distance cleanly (e.g. 85 m or 1.2 km)
  public formatDistance(distanceMeters: number): string {
    if (distanceMeters < 1000) {
      return `${Math.round(distanceMeters)} m`;
    }
    return `${(distanceMeters / 1000).toFixed(1)} km`;
  }
}

export const locationService = new LocationService();
