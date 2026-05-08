import { Component, OnDestroy } from '@angular/core';
import { CartService } from '../services/cart.service';
import { Observable, min } from 'rxjs';
import Swal from 'sweetalert2';
import { Route, Router } from '@angular/router';
import { PlatService } from '../services/plat.service';
import { LivreurService } from '../services/livreur.service';
import { koujinaService } from '../services/koujina.service';
import { mapService } from '../services/map-service.service';
import * as L from 'leaflet';
import { getDistance } from 'geolib';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnDestroy {
  cartItems: Observable<any[]>;
  public products: any = [];
  livreurs : any = []
  onLigneLivreur : any = []
  nearestLivreur : any= []
  koujinaAdresse : any = {}
  product : any = {}
  koujinas : any = []

  public grandTotal !: number;
  total: any
  isButtonDisabled: boolean = false;
  koujinaCoordinates:any;
  livreurCoordinates: any
  closestDeliveryman : any
  constructor(private cartService: CartService,
    private route: Router,
    private platService: PlatService,
    private livreurService : LivreurService,
    private koujinaService : koujinaService,
    private mapService : mapService
    ) {

    this.cartItems = this.cartService.getProducts();
  }

  ngOnInit(): void {




      this.checkAndSetButtonState();
 

    this.cartService.getProducts()
      .subscribe(res => {
        this.products = res;
        console.log(this.products, 'this.products');

        


        this.grandTotal = this.cartService.getTotalPrice();

        console.log(this.grandTotal);


      })
  }

  ngOnDestroy(){
    this.addItem
  }
  removeItem(item: any) {
    this.cartService.removeCartItem(item);
  }

  addItem(item: any) {
    this.cartService.addItem(item)
  }
  emptycart() {


    this.cartService.removeAllCart();
  }

  
  
  payerFunc() {
    this.products.forEach((product: any) => {
      if ((product.cathegorie === 'ftour' || product.cathegorie === 'deal') && product.quantite > product.maxQt) {
        Swal.fire({
          icon: 'error',
          title: 'Quantité demandée élevée',
          text: 'Quantité demandée supérieure au stock',
          timer: 2500
        });
      } else if (product.cathegorie === 'surCommande' || product.cathegorie === 'kamia') {
        Swal.fire({
          title: 'Choisissez une date de livraison',
          html: '<input id="swal-input-date" type="date">',
          allowOutsideClick: false,
          showCancelButton: true,
          confirmButtonText: 'Confirmer',
          preConfirm: () => {
            const dateInput = document.getElementById('swal-input-date') as HTMLInputElement;
            const selectedDate = dateInput.value;
            return selectedDate;
          }
        }).then((result) => {
          if (result.isConfirmed) {
            const selectedDate = result.value;
            let today = new Date();
            if (selectedDate && new Date(selectedDate) < today) {
              Swal.fire({
                icon: 'warning',
                title: 'Minimum 24h à l\'avance',
                timer: 3000
              });
            } else {
              product.deliveryDate = selectedDate;

              let addressLivraison : any = {}
               addressLivraison = JSON.parse(localStorage.getItem('address')!);
              product.deliveryAdress = addressLivraison;
              this.koujinaService.getkoujinaById(product.koujinaId).subscribe((response) => {
                this.koujinaAdresse = response.koujina.address;
                product.koujinaAdresse = this.koujinaAdresse;
               
              });
              const order = {
                products: this.products,
                
              };
            
              localStorage.setItem('order',(JSON.stringify(order)));
              this.route.navigate(['/livraison-form']);

            }
          }
        });
      } else {
        // Handling other categories
        let rest = product.maxQt - product.quantite;
        this.platService.updatePlatQuantity(product._id, rest).subscribe((response) => {
       
        });
        let addressLivraison = JSON.parse(localStorage.getItem('address')!);
        product.deliveryAdress = addressLivraison;
        this.koujinaService.getkoujinaById(product.koujinaId).subscribe((response) => {
          console.log(response,'koujinaaa');
          

          this.koujinaAdresse = response.koujina.address;
          product.koujinaAdresse = this.koujinaAdresse;
          this.findClosestDeliveryMan(this.products);
          
          
        });
      }
    });
  }
  findClosestDeliveryMan(products: any[]) {
    const totalProducts = products.length;
    let processedProducts = 0;
    let minTotalDistance = Infinity;
    let closestDeliveryman: any = null;
  
    products.forEach((product: any) => {
      this.koujinaService.getkoujinaById(product.koujinaId).subscribe((koujinaResponse) => {
        const koujinaAdresse = koujinaResponse.koujina.address;
  
        this.livreurService.getLivreur().subscribe((response) => {
          const livreurs = response.livreurs.filter((livreur: any) => livreur.status === 'enLigne');
  
          livreurs.forEach((livreur: any) => {
            this.livreurCoordinates = L.latLng(livreur.address.lat, livreur.address.lon);
            const distance = getDistance(
              { latitude: koujinaAdresse.lat, longitude: koujinaAdresse.lon },
              { latitude: this.livreurCoordinates.lat, longitude: this.livreurCoordinates.lng }
            );
  
            if (distance < minTotalDistance) {
              minTotalDistance = distance;
              closestDeliveryman = livreur;
            }
          });
  
          processedProducts++;
  
          if (processedProducts === totalProducts) {
            if (closestDeliveryman) {
              console.log('Closest deliveryman:', closestDeliveryman);
              // Now you can proceed with finalizing orders using this closest deliveryman
              this.finalizeOrders(products, closestDeliveryman._id);
            } else {
              console.log('No deliveryman found');
            }
          }
        });
      });
    });
  }
  
 

  finalizeOrders(products: any[], closestDeliveryman: any) {
    const order = {
      products: products,
      deliveryMan: closestDeliveryman
    };
  
    // Finalize the order here
    const orderString = JSON.stringify(order);
    localStorage.setItem('order', orderString);
  
    // Update the status of the closest deliveryman only once
    this.livreurService.updateLivreurStatus("livraison", closestDeliveryman).subscribe((response) => {
      if (response.message === 'livreur Status updated successfully') {
        console.log(response.message);
      } else {
        console.log(response);
      }
  
      console.log('Closest deliveryman:', closestDeliveryman);
  
      // Navigate after updating the status
      this.route.navigate(['/livraison-form']);
    });
  }
  
  

  checkAndSetButtonState(): void {
    const currentDate = new Date();
    const currentHour = currentDate.getHours();

    // Disable the button if the current time is between 22:00 (10 PM) and 10:00 (10 AM)
     // this.isButtonDisabled = currentHour >= 22 || currentHour < 10;
  }

}
