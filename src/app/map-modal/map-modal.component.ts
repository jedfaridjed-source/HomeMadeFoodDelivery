import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ModalService } from '../services/modal.service';
import { mapService } from '../services/map-service.service';
import { MapComponent } from '../map/map.component';
import { Location } from '@angular/common';

@Component({
  selector: 'app-map-modal',
  templateUrl: './map-modal.component.html',
  styleUrls: ['./map-modal.component.css']
})
export class MapModalComponent  {
  @ViewChild(MapComponent) mapComponent!: MapComponent;
  bsModalRef!: BsModalRef;

  
  constructor(private modalService : ModalService,
    private mapService : mapService,
    private location : Location,
   
   
    private elementRef: ElementRef
){

  }
  
  ngOnInit(){
    
  }
  ngAfterViewInit() {
    this.handleModalShown();
  
  }

  close() {
    this.modalService.closeModal();
  }

  handleModalShown() {
    if (this.mapComponent) {
   
      this.mapComponent.triggerMapResize();
    }
  }
}
