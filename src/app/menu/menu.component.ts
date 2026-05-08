import { Component } from '@angular/core';
import { PlatService } from '../services/plat.service';
import { CartService } from '../services/cart.service';
import Swal from 'sweetalert2';
import { koujinaService } from '../services/koujina.service';
import { getDistance } from 'geolib';
import { Router } from '@angular/router';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent {
  plats: any = [];
  ftour: any = [];
  surCommande: any = [];
  kamia: any = [];
  deal: any = [];

  plat: any = {}
  koujinaId: any
  koujinas: any = []
  koujinaAdresse: any = {}
  koujina: any = {}
  address : any = {}


  constructor(private platService: PlatService,
    private cartService: CartService,
    private koujinaService: koujinaService,
    private router: Router) { }

  ngOnInit() {



    // this.platService.getPlat().subscribe((data) => {
    //   this.plats = data.plats;

    //   this.plats.forEach((plat: any) => {
    //     this.koujinaId = plat.koujinaId;

    //     this.koujinaService.getkoujinaById(this.koujinaId).subscribe((response) => {
    //       console.log(response, 'koujina');
    //       this.koujinas.push(response.koujina);

    //       this.koujinaAdresse = response.koujina.address;

    //       let date = new Date();

    //       let clientAdresse = JSON.parse(localStorage.getItem('address')!);
    //       console.log(clientAdresse.lat);

    //       if (this.koujinaAdresse && clientAdresse) {
    //         const distance = getDistance(
    //           { latitude: this.koujinaAdresse.lat, longitude: this.koujinaAdresse.lon },
    //           { latitude: clientAdresse.lat, longitude: clientAdresse.lon }
    //         );
    //         console.log(distance, 'distance');
    //         let maxDistance = 10000
    //         if (plat.cathegorie === 'ftour' && distance < maxDistance) {
    //           if (plat.maxQt === 0 || plat.createdAt > date) {
    //             this.platService.deletePlat(plat._id).subscribe((response) => {
    //               console.log(response);
    //             });
    //           }
    //           this.ftour.push(plat);
    //         }
    //       } else {
    //         console.error('koujinaAdresse or clientAdresse is undefined');
    //       }


    //       if (plat.cathegorie === 'surCommande') {
    //         this.surCommande.push(plat);
    //       }
    //       if (plat.cathegorie === 'kamia') {
    //         this.kamia.push(plat);
    //       }
    //     });
    //   });
    // });
    this.platService.getPlat().subscribe((data) => {
      this.plats = data.plats;
      const clientAddress = JSON.parse(localStorage.getItem('address')!);

      if (!clientAddress || !clientAddress.lat || !clientAddress.lon) {
        console.error('Client address is missing or invalid.');
        return;
      }

      this.plats.forEach((plat: any) => {
        this.koujinaId = plat.koujinaId;

        this.koujinaService.getkoujinaById(this.koujinaId).subscribe((response) => {
          console.log(response, 'koujina');
          this.koujina = response.koujina;
          this.address = this.koujina.address
          console.log(this.address);
          
          plat.koujinaAddress = this.address
          plat.koujinaName = this.koujina.name
          console.log(plat.koujinaName);
          

          if (!this.koujina.address || !this.koujina.address.lat || !this.koujina.address.lon) {
            console.error('Koujina address is missing or invalid.');
            return;
          }

          const distance = getDistance(
            { latitude: this.koujina.address.lat, longitude: this.koujina.address.lon },
            { latitude: clientAddress.lat, longitude: clientAddress.lon }
          );
          console.log(`Distance from ${this.koujina.name} to client: ${distance} meters`);

          let date = new Date();

          if (distance <= 10000) {
            if (plat.cathegorie === 'ftour' || plat.cathegorie === 'deal' ) {
              if (plat.maxQt === 0 || plat.createdAt > date) {
                this.platService.deletePlat(plat._id).subscribe((response) => {
                  console.log(response);
                });
              }
              this.ftour.push(plat);
            }

          }



          if (plat.cathegorie === 'surCommande') {
            this.surCommande.push(plat);
            console.log(this.surCommande);
            


          }
          if (plat.cathegorie === 'kamia') {
            this.kamia.push(plat);
          }
        });
      });


      setTimeout(() => {
        if (this.ftour.length === 0) {
          Swal.fire({
            title: 'Pas de plat dans votre position',
            text: 'changer De position',
            showCancelButton: true,
            showConfirmButton: true,
            allowOutsideClick: false
          }).then((result) => {
            if (result.isConfirmed) {
              this.router.navigate(['/map']);
            }
          });
        }
      }, 3000);
    });



  }



  order(plat: any) {


    this.cartService.addtoCart(plat);
    Swal.fire({
      title: 'Plat Ajouté',
      timer: 600
    });

  }

}
