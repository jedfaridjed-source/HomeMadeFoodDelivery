import { Injectable } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { MapComponent } from '../map/map.component';
import { MapModalComponent } from '../map-modal/map-modal.component';


@Injectable({
  providedIn: 'root'
})
export class ModalService {
  bsModalRef!: BsModalRef;



  constructor(private modalService: BsModalService) {}

  showModal() {
    this.bsModalRef = this.modalService.show('#mapModal');
   
  }
  openMapModal() {
    this.bsModalRef = this.modalService.show(MapModalComponent, { class: 'modal-lg' });
  }

  closeModal(){
    this.bsModalRef.hide()
  }
}
