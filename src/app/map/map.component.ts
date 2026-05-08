import { AfterViewInit, Component, ElementRef, Input, OnDestroy, Renderer2 } from '@angular/core';
import * as L from 'leaflet';
import { mapService } from '../services/map-service.service';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css']
})
export class MapComponent implements AfterViewInit, OnDestroy {
  @Input() showButton: boolean = true;
  map!: L.Map;
  marker!: L.Marker;
  circle!: L.Circle;
  adresse : any = {}
  previousRoute: string;

  constructor(private renderer: Renderer2, private mapService: mapService,private router : Router,
              private location : Location) {
    this.previousRoute=this.router.url;
    this.mapService.positionChanged.subscribe((newPosition: any) => {
      console.log('New position:', newPosition);

      this.mapService.reverseGeocode(newPosition.lat,newPosition.lng).then((result: any) => { 
        console.log(result,'result');
        this.adresse = result
      })
      this.adresse=newPosition
      console.log('New position:', this.adresse);
      // You can do whatever you need with the new position here, such as updating your form
    });
  }

  ngOnInit() {
    // this.adresse = JSON.parse(localStorage.getItem('address') || '{}');
    // console.log('Initial address:', this.adresse);


}

  ngAfterViewInit() {
    
    this.map = L.map('map').setView([34.25, 9.45], 11);
    var osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    });
    osm.addTo(this.map);

    var customIcon = L.icon({
      iconUrl: 'assets/img/placeholder.png',
      iconSize: [50, 50],
      iconAnchor: [22, 94],
      popupAnchor: [-3, -76],
      shadowSize: [68, 95],
      shadowAnchor: [22, 94] // The point of the icon that corresponds to the marker's location
    });

    this.marker = L.marker([34.25, 9.45], { icon: customIcon, draggable: true }).addTo(this.map).bindPopup("vous êtes là.");
    this.circle != null;

    let savedAddress: any = localStorage.getItem('address');
    if (!navigator.geolocation) {
      alert("Your browser doesn't support geolocation");
    } else if (savedAddress) {
      // console.log('votre localisation est enregistrée');
      savedAddress = JSON.parse(savedAddress);
      const savedPosition = L.latLng(savedAddress.lat, savedAddress.lon);
      this.marker.setLatLng(savedPosition);
      this.reverseGeocode(savedPosition.lat, savedPosition.lng);
      this.map.setView(savedPosition, 16);
    } else {
      navigator.geolocation.getCurrentPosition(this.getPosition.bind(this));
    }

    this.marker.on('dragend', this.onMarkerDragEnd.bind(this));

    const modalElement = document.getElementById('modalContent'); // Replace 'modalElement' with the ID of your modal element
    if (modalElement) {
      modalElement.addEventListener('shown.bs.modal', this.triggerMapResize.bind(this));
    }
  }

  ngOnDestroy() {
    const modalElement = document.getElementById('modalContent'); // Replace 'modalElement' with the ID of your modal element
    if (modalElement) {
      modalElement.removeEventListener('shown.bs.modal', this.triggerMapResize.bind(this));
    }
  }

  triggerMapResize() {
    setTimeout(() => {
      this.renderer.setStyle(this.map.getContainer(), 'display', 'none');
      this.map.invalidateSize();
      this.renderer.setStyle(this.map.getContainer(), 'display', 'block');
    }, 10);
  }

  getPosition(position: { coords: { latitude: any; longitude: any; accuracy: any } }) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;

    this.marker.setLatLng([lat, lng]);

    if (this.circle) {
      this.map.removeLayer(this.circle);
    }

    this.circle = L.circle([lat, lng], 1000).addTo(this.map);

    this.reverseGeocode(lat, lng)
      .then(() => {
        this.map.setView([lat, lng], 12);
      })
      .catch((error: any) => {
        console.log('Error occurred:', error);
      });

    // Emit position change event
    this.mapService.emitPositionChanged({ lat, lng });
  }

  onMarkerDragEnd(event: L.LeafletEvent) {
    const markerPosition = event.target.getLatLng();

    this.reverseGeocode(markerPosition.lat, markerPosition.lng)
      .then(() => {
        this.map.setView(markerPosition, 16);
      })
      .catch((error: any) => {
        console.log('Error occurred:', error);
      });

    // Emit position change event
    this.mapService.emitPositionChanged({ lat: markerPosition.lat, lng: markerPosition.lng });
  }

  async reverseGeocode(lat: number, lng: number) {
    try {
      const address = await this.mapService.reverseGeocode(lat, lng);
      // console.log(address, 'Address before storage');
    } catch (error) {
      console.log('Error occurred:', error);
    }
  }

  changerPosition(){
    this.adresse = JSON.parse(localStorage.getItem('address') || '{}');
    console.log('change:', this.adresse);
    this.back()
  }

  back(){
    this.location.back()
  }
}
