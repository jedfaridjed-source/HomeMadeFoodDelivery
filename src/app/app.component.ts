import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LoaderService } from './services/loader.service';
import Swal from 'sweetalert2';
import { CartService } from './services/cart.service';
import { LivreurService } from './services/livreur.service';
import { mapService } from './services/map-service.service';
import { ModalService } from './services/modal.service';
import { from } from 'rxjs';
import { map, tileLayer } from 'leaflet';
import { MapComponent } from './map/map.component';
import { BsModalRef, ModalDirective } from 'ngx-bootstrap/modal';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
// import { MatDialog } from '@angular/material/dialog';
import { MapModalComponent } from './map-modal/map-modal.component';
import { koujinaService } from './services/koujina.service';
// import { ModalComponent } from './modal/modal.component';


@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  @ViewChild(MapComponent) mapComponent!: MapModalComponent;
  @ViewChild('mapModal') mapModal!: ModalDirective;
  userConnected: boolean = false
  user: any = {}
  adresse: any = {}
  title = 'chfamma-ftour';

  currentAdress: any = {}
  bsModalRef!: BsModalRef;
  constructor(private router: Router,
    private loadingService: LoaderService,
    private cartService: CartService,
    private livreurService: LivreurService,
    private mapService: mapService,
    private modalService: NgbModal,
    private koujinaService: koujinaService
    // public dialog: MatDialog
  ) { }
  ngOnInit() {
    $('#mapModal').on('shown.bs.modal', function () {
      $('#myInput').trigger('focus')
    })


    // navigator.geolocation.getCurrentPosition(this.mapService.getPosition)
    // this.mapService.positionChanged.subscribe((position) => {
    //   this.showPosition(position);
    //   console.log(position,'position');

    // });

    this.adresse = localStorage.getItem('address')
    this.adresse = JSON.parse(this.adresse)
    if (!this.adresse) {
      this.getCurrentPosition();
    }



    this.user = localStorage.getItem('koujina') || localStorage.getItem('client')
      || localStorage.getItem('user') || localStorage.getItem('livreur');

    this.user = JSON.parse(this.user)
    if (this.user.loggedIn = true) {
      this.userConnected = true;
       console.log(this.user);

    } else {
      this.userConnected = false
    }

  }


  logout() {




console.log(this.user);


    if (localStorage.getItem('livreur')) {
      this.livreurService.updateLivreurStatus('horsLigne', this.user.id).subscribe((reponse) => {
        console.log(reponse);
        if (reponse.message === 'livreur Status updated successfully') {
          localStorage.removeItem('livreur')
        } else {
          console.log(reponse.message);

        }


      })
    } else if (localStorage.getItem('koujina')) {
      this.koujinaService.updatekoujinaStatus(this.user._id, 'horsLigne').subscribe((responseKoujina) => {
        if (responseKoujina.message === 'Koujina Status updated successfully') {
          localStorage.removeItem('koujina')
        } else {
          console.log(responseKoujina.message);

        }
      })
    } else {
      localStorage.removeItem('client')
      localStorage.removeItem('admin')
      localStorage.removeItem('user')
    }

    localStorage.removeItem('client')
    localStorage.removeItem('admin')
    localStorage.removeItem('user')
     this.router.navigate(['/home'])
  }
  profile() {
    let user = JSON.parse(localStorage.getItem('user')!)
    let koujina = JSON.parse(localStorage.getItem('koujina')!)
    let client = JSON.parse(localStorage.getItem("client")!)
    let livreur = JSON.parse(localStorage.getItem('livreur')!)

    // console.log(user);

    if (user) {
      this.router.navigate([`adminPage/${user.id}`]);
    } else if (koujina) {
      let koujinaId = koujina._id;
      this.router.navigate([`brand-profile/${koujinaId}`]);
    } else if (client) {
      let clientId = client._id;
      this.router.navigate([`client-profile/${clientId}`]);
    } else if (livreur) {
      let livreurId = livreur.id;
      this.router.navigate([`livreurPage/${livreurId}`]);
    } else {
      Swal.fire({
        icon: 'error',
        title: 'ooOOps',
        text: 'Vous n\'êtes pas connecté',
        timer: 2500
      });
      // window.location.reload()
    }
  }

  getCurrentPosition() {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userPosition = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        console.log(position, 'position');
        //  this.mapService.reverseGeocode(position.coords.latitude , position.coords.longitude)

        this.showPosition(position)

        // Trigger position update in the map component
        this.mapService.emitPositionChanged(userPosition);
      },
      (error) => {
        console.log('Error getting user position:', error);
      }
    );
  }
  showPosition(position: any) {
    //  this.modalService.openMapModal()
    let lat = position.coords.latitude
    let lon = position.coords.longitude

    from(this.mapService.reverseGeocode(lat, lon))
      .subscribe((data) => {
        console.log(data.display_name, 'data reverse');
        this.currentAdress = data
        console.log(this.currentAdress.display_name, 'current adress');

        Swal.fire({
          title: 'Votre position',
          text: `Rue: ${this.currentAdress.display_name}`,
          showCancelButton: true,
          confirmButtonText: 'Update',
          cancelButtonText: 'Close',
          reverseButtons: true,
          focusCancel: true,
        }).then((result) => {
          if (result.isConfirmed) {
            this.router.navigate(['/map'])



          } else if (result.dismiss === Swal.DismissReason.cancel) {
            Swal.close()
            console.log('Close action');
          }
        }).catch((error) => {
          Swal.fire({
            icon: 'error',
            title: 'Error please contact support'

          })
        });
      });



  }
  // openModal(content:any) {
  //   this.modalService.open(content, { centered: true });
  // }
  // openModal() {
  //   this.dialog.open(MapModalComponent, {
  //     width: '400px',
  //     // Other configuration options
  //   });
  // }


  close() {
    $('#mapModal').hide()
  }


  // handleModalShown() {
  //   this.mapComponent.triggerMapResize();
  // } 
  // handleModalShown() { 
  //   setTimeout(() => {
  //     this.mapComponent.triggerMapResize();
  //   }, 200); // Adjust the delay as needed
  // }
}

