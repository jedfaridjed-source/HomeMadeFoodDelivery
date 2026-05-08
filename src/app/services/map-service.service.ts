import { Injectable, EventEmitter, ElementRef, NgZone } from '@angular/core';
import * as L from 'leaflet';

@Injectable({
  providedIn: 'root'
})

export class mapService {
  private map!: L.Map;
  positionChanged: EventEmitter<any> = new EventEmitter<any>();
 



  initializeMap(mapContainer: ElementRef) {
    this.map = L.map(mapContainer.nativeElement);

    this.map.on('moveend', () => {
      const center = this.map.getCenter();
      this.positionChanged.emit({ lat: center.lat, lng: center.lng });
    });
  }

  getMap(): L.Map {
    if (!this.map) {
      throw new Error('Map is not initialized. Call initializeMap() before accessing the map.');
    }
    return this.map;
  }

  getPosition = (position: { coords: { latitude: any; longitude: any; accuracy: any; }; }) => {
    var lat = position.coords.latitude;
    var lng = position.coords.longitude;

    console.log("Latitude:", lat);
    console.log("Longitude:", lng);

    this.reverseGeocode(lat, lng); 
}
  // async reverseGeocode(lat: number, lng: number) {
  //   var url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;

  //   return fetch(url)
  //     .then(response => response.json())
  //     .then(data => {
  //       if (data) {
  //         var address = {
  //           lat: data.lat,
  //           lon: data.lon,
  //           display_name: data.display_name,
  //           country: data.address.country,
  //           country_code: data.address.country_code,
  //           county: data.address.county,
  //           postcode: data.address.postcode,
  //           road: data.address.road,
  //           state: data.address.state,
  //           state_district: data.address.state_district,
  //         };

  //         localStorage.setItem('address', JSON.stringify(address));
  //         return address;
  //       } else {
  //         throw new Error('Reverse geocoding failed.');
  //       }
  //     })
  //     .catch(error => {
  //       console.log('Error occurred:', error);
  //       throw error;
  //     });
  // }
  async reverseGeocode(lat: number, lng: number) {
    var url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
  
    try {
      const response = await fetch(url);
      const data = await response.json();
  
      if (data) {
        var address = {
          lat: data.lat,
          lon: data.lon,
          display_name: data.display_name,
          country: data.address.country,
          country_code: data.address.country_code,
          county: data.address.county,
          postcode: data.address.postcode,
          road: data.address.road,
          state: data.address.state,
          state_district: data.address.state_district,
        };
  
        localStorage.setItem('address', JSON.stringify(address));
        return address;
      } else {
        throw new Error('Reverse geocoding failed.');
      }
    } catch (error) {
      console.log('Error occurred:', error);
      throw error;
    }
  }
  

  emitPositionChanged(position: any) {
    this.positionChanged.emit(position);
    
  }

  

 

 

}