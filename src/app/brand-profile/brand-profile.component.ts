import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { koujinaService } from '../services/koujina.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PlatService } from '../services/plat.service';
import { mapService } from '../services/map-service.service';

import * as L from 'leaflet';
import { OrderService } from '../services/order.service';
import Swal from 'sweetalert2';
import { CartService } from '../services/cart.service';
import { ClientService } from '../services/client.service';
import { FacturationService } from '../services/facturation.service';
import { InvoiceService } from '../services/invoice.service';
import { Subscription } from 'rxjs';
import { SocketService } from '../services/socket.service';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LivreurService } from '../services/livreur.service';
import { getDistance } from 'geolib';


@Component({
  selector: 'app-brand-profile',
  templateUrl: './brand-profile.component.html',
  styleUrls: ['./brand-profile.component.css'],
  animations: [
    trigger('strobe', [
      state('active', style({
        color: 'red',
        fontWeight: 'bold'
      })),
      state('inactive', style({
        color: 'inherit',
        fontWeight: 'normal'
      })),
      transition('active <=> inactive', animate('500ms ease-in-out'))
    ])
  ]
})
export class BrandProfileComponent implements AfterViewInit {
  @ViewChild('myMap', { static: true }) myMap!: ElementRef;
  
  pdfSrc = 'assets/sample.pdf';
  koujina: any = {}
  plat: any = {}
  adress: any = {}
  plats: any = []
  orders: any = []
  ordere: any = {}
  productsList: any = []
  product: any = {}
  products : any = []
  pastProducts: any = []
  lastProducts: any = []
  private map!: L.Map;
  selectedFile: any;
  imageUrl!: any
  koujinaId: any
  brandForm!: FormGroup
  koujinaForm!: FormGroup
  totalSum: any;
  platQt: any;
  orderId: any;
  disabledButton: boolean = false
  lastOrders: any = []
  lastOrder: any = {}
  pastOrders: any = []
  finishedOrders: any = []
  pastOrder: any = {}
  clientId: any
  client: any
  modalite: any;
  ourPart: any;
  percent: number = 0.1
  koujinaPart: any
  facture: any = {}
  factures: any = []
  livreurId : any
  livreur : any = {}
  notifications: any[] = [];
  notificationSubscription: Subscription;
  somme: any = 0
  payedOrders: any =[]
  livreurCoordinates: any


  constructor(private koujinaService: koujinaService,
    private activatedRoute: ActivatedRoute,
    private platService: PlatService,
    private router: Router,
    private mapService: mapService,
    private orderService: OrderService,
    private cartService: CartService,
    private clientService: ClientService,
    private formBuilder: FormBuilder,
    private facturationService: FacturationService,
    private invoiceService: InvoiceService,
    private socketService : SocketService,
    private snackBar: MatSnackBar,
    private livreurService : LivreurService
  ) {
    const id = this.activatedRoute.snapshot.params['id'];
    // console.log(id);
this.socketService.joinKoujinaRoom(id)

    this.notificationSubscription = this.socketService.onNotification().subscribe({
        
      next: (notification) => {
        if (notification) {
           const { message, id} = notification; 
           this.notifications.push({ message,id }); 
           console.log(this.notifications,'notifications');
          
           this.showNotification(message);

               this.playNotificationSound();
        }
      },
      error: (error) => {
        console.error('Error in notification subscription:', error);
      }
    });

    this.koujinaForm = this.formBuilder.group({
      tel: [''],
      pwd: [''],
      img: ['']
    })
  }
  ngAfterViewInit() {
    // setTimeout(() => {
    //   this.mapService.initializeMap(this.myMap);
    // }, 500); // Adjust the delay as needed
  }

  ngOnInit() {

   
    
    const id = this.activatedRoute.snapshot.params['id'];
    // console.log(id);
this.socketService.joinKoujinaRoom(id)
    this.koujinaService.getkoujinaById(id).subscribe((response) => {
      console.log(response.koujina.address);
      localStorage.setItem('koujina', JSON.stringify(response.koujina))
      this.koujina = response.koujina
      this.adress = this.koujina.address
      // console.log(this.adress);

    })



    this.koujinaId = id
    // console.log(this.koujinaId);

    this.platService.getByKoujinaId(this.koujinaId).subscribe((data) => {

      // console.log(data, 'response');
      this.plats = data


    })
   
    this.getOrder()

   

    this.facturationService.getFactureById(id).subscribe((response) => {
       console.log(response);

      this.factures = response.factures
       console.log(this.factures);


    })

  }
  ngOnDestroy(): void {
    // Unsubscribe from notification subscription to avoid memory leaks
    this.notificationSubscription.unsubscribe();
  }

  getOrder() {
    this.orderService.getOrdersByKoujinaId(this.koujinaId).subscribe((response) => {
      this.orders = response.orders;
      console.log(this.orders, 'this orders');
  
      const currentDate = new Date();
      this.lastOrders = [];
      this.pastOrders = [];
      this.client = [];
  
      this.orders.forEach((order: any) => {
        let isOrderAnnuler = false;
        let orderTotal = 0;
  
        if (order.status === 'delivered' || order.status === 'refused' || order.status === 'finished') {
          isOrderAnnuler = true;
  
          order.productList.forEach((product: any) => {
            // Processing finished orders
            this.finishedOrders.push({
              order: {
                id: order._id,
                clientId: order.clientId,
                status: order.status,
                createdAt: order.createdAt,
              },
              product,
              koujinaId: product.koujinaId,
            });
          });
        }
  
        const dateFromTimestamp = new Date(order.createdAt * 1000);
  
        if (this.isSameDay(currentDate, dateFromTimestamp) && order.status !== 'delivered' && order.status!=='finished') {
          order.productList.forEach((product: any) => {
            // Processing current day orders
            if (product.koujinaId === this.koujinaId) {
              this.lastOrders.push({
                order: {
                  id: order._id,
                  clientId: order.clientId,
                  status: order.status,
                  createdAt: order.createdAt,
                  isAnnuler: isOrderAnnuler,
                  deliveryAddress : order.deliveryAddress
                },
                product,
                koujinaId: product.koujinaId,
                livreur: order.livreur,
              });
            }
          });
        } else {
          order.productList.forEach((product: any) => {
            // Processing past orders
            if (product.koujinaId === this.koujinaId) {
              orderTotal += product.prix;
              order.orderTotal = orderTotal;
  
              this.pastOrders.push({
                order: {
                  id: order._id,
                  clientId: order.clientId,
                  status: order.status,
                  createdAt: order.createdAt,
                  isAnnuler: isOrderAnnuler,
                  reglement: order.reglement,
                  modePaiement: order.modePaiement,
                },
                product,
                koujinaId: product.koujinaId,
                livreur: order.livreur,
              });
            }
            
          });
        }
        if (order.koujina ==='payer') {
console.log(this.koujinaId);

          order.productList.forEach((product: any) => {
          
            if (product.koujinaId === this.koujinaId) {
              orderTotal += product.prix;
              order.orderTotal = orderTotal;
  
              this.payedOrders.push({
                order: {
                  id: order._id,
                  clientId: order.clientId,
                  status: order.status,
                  createdAt: order.createdAt,
                  isAnnuler: isOrderAnnuler,
                  reglement: order.reglement,
                  modePaiement: order.modePaiement,
                  livreur: order.livreur,
                  koujina : order.koujina
                },
                product,
                koujinaId: product.koujinaId,
                
              });
            }
            
          });
         
        }
      });
  
      console.log('Last Orders:', this.lastOrders);
      console.log('Past Orders:', this.pastOrders);
      console.log('payed Orders:', this.payedOrders);
    });
  }

  
  showNotification(message: string) {
    
    let snackBarRef =  this.snackBar.open(message, 'accepter', {
      horizontalPosition: 'end',
      verticalPosition:'top', 
      
    });
    snackBarRef.onAction().subscribe(() => {
      
      this.getOrder()
      snackBarRef.dismiss();
    });
  }

  playNotificationSound(): void {
    const audio = new Audio('http://localhost:3000/notificationSound.mp3');
    audio.play()
    // const playPromise = audio.play();
    // if (playPromise !== undefined) {
    //   playPromise.then(_ => {
    //     // Audio playback started successfully
    //   }).catch(error => {
    //     console.error('Failed to play notification sound:', error);
    //   });
    // }
    .catch(error => {
      console.error('Failed to play notification sound:', error);
    })
  }

  viewInvoice(facture: any) {
    this.invoiceService.viewInvoice(facture)
  }
  downloadInvoice(facture: any) {
    // console.log(facture);

    this.invoiceService.downloadInvoice(facture).subscribe({
      next: (pdfBlob) => {
        const blob = new Blob([pdfBlob], { type: 'application/pdf' });

      
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'facture.pdf';

        document.body.appendChild(link);

        link.click();
        console.log(link.click());

        document.body.removeChild(link);
      },
      error: (error) => {
        console.error('Error downloading PDF:', error);
        
      }
    });
  }



 
  isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDay() === date2.getDay()
    );


  }


  order(plat: any) {
    if (plat.quantite > plat.maxQt) {
      Swal.fire({
        icon: 'error',
        title: 'quantité demander est élevé',
        text: 'quantité demander est superieur au stock',
        timer: 2500
      })
    } else {
      this.cartService.addtoCart(plat);
    }

  }
  koujinaEditFunc(id: any) {
    console.log(id, 'idKoujina');
    console.log(this.koujina, 'koujina');
    this.koujinaService.updateKoujina(this.koujina, this.koujinaForm.value.img).subscribe((data) => {
      console.log(data);

      if (data.message === 'Koujina not found') {
        Swal.fire({
          icon: 'error',
          title: 'Erreur 404',
          timer: 2500
        })
      } else if (data.message === 'Failed to update koujina Status') {
        Swal.fire({
          icon: 'error',
          title: 'Erreur 500',
          timer: 2500
        })
      } else {
        Swal.fire({
          icon: 'success',
          title: 'Cuisne mis a jour',
          timer: 2500
        })
      }

    })

  }
  callDelivery(order:any){
  
console.log(order);

    let minTotalDistance = Infinity;
    let closestDeliveryman: any = null;
    let koujinaId = order.koujinaId
    let koujinaAddress : any


this.koujinaService.getkoujinaById(koujinaId).subscribe((responseKoujina)=>{
koujinaAddress= responseKoujina.koujina.address
console.log(koujinaAddress);

})

this.livreurService.getLivreur().subscribe((response) => {
  const livreurs = response.livreurs.filter((livreur: any) => livreur.status === 'enLigne');

  livreurs.forEach((livreur: any) => {
      this.livreurCoordinates = L.latLng(livreur.address.lat, livreur.address.lon);
      const distance = getDistance(
          { latitude: koujinaAddress.lat, longitude: koujinaAddress.lon },
          { latitude: this.livreurCoordinates.lat, longitude: this.livreurCoordinates.lng }
      );
      console.log(distance);

      if (distance >= 10000) {
          // If distance is greater than or equal to 10000
          if (livreur.vehicule === 'voiture') {
              // If deliveryman has a car, assign as closest deliveryman
              closestDeliveryman = livreur;
          }
      } else if (distance < 10000) {
          // If distance is less than 10000
          if (livreur.vehicule === 'moto') {
              // If deliveryman has a motorbike, assign as closest deliveryman
              closestDeliveryman = livreur;
          }
      } else {
          // If distance is neither greater than nor less than 10000
          minTotalDistance = distance;
          closestDeliveryman = livreur;
      }

      
  });
  console.log(closestDeliveryman, 'closest deliveryman');
  
  this.orderService.updateOrderlivreur(closestDeliveryman._id , order.order.id).subscribe((response)=>{
    console.log(response);
    
  })
  this.livreurService.updateLivreurStatus(closestDeliveryman._id, "livraison").subscribe();
   this.socketService.joinLivreurRoom(closestDeliveryman._id);
   this.socketService.emitNotification(closestDeliveryman._id,order.order.id)
});

  }
  action(value: any, _id: any) {

    console.log(value, 'value', _id, 'id');
    // if (value ==='pickedClient' || value ==='pickedDelivery') {
    //   this.disabledButton = true
    // }
    if (value === 'annuler') {

      this.disabledButton = true

      console.log(this.lastOrders, 'last orders');

      this.lastOrders.forEach((order: any) => {

        this.platService.getPlatById(order.product.id).subscribe((response) => {
          console.log(response);
          this.plat = response.plat
          console.log(this.plat);



          console.log(order.product.quantite);
          console.log(this.plat.maxQt);

          let qt = order.product.quantite + this.plat.maxQt

          console.log(order.product.id, qt, 'sent');
          this.platService.updatePlatQuantity(order.product.id, qt).subscribe((response) => {


            if (response.message === 'Plat quantity updated successfully') {

            } else {
              alert('failed to update order Quantity')

            }

          })

        })


      });
    

    }
    this.orderService.updateOrder(_id, value).subscribe(
      (response) => {
        console.log(response.order.status,'order status brand')
        this.socketService.emitNotification(response.order.livreur,value)
      },
      (error) => {
        console.error(error, 'Error updating product');
      }
    )


  }

  onFileSelected(event: any): void {


    this.selectedFile = event.target.files[0];
    this.previewImage();
  }

  previewImage(): void {
    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageUrl = e.target.result;
      };
      reader.readAsDataURL(this.selectedFile);
      // this.imageUrl.push(this.selectedFile.name);
      this.koujinaForm.patchValue({ img: this.selectedFile });
      this.koujinaForm.updateValueAndValidity();
    }

  }
  getOrderId(id: any) {
    console.log(id);

    this.orderService.getOrderById(id).subscribe((data) => {
      this.ordere = data.order
      console.log(this.order, 'ordrr');

      console.log(this.ordere.productList);
      this.products = this.ordere.productList

      console.log(this.products);

      this.somme = this.products.reduce((sum: any, product: { total: any; }) => sum + product.total, 0);


    })
  } 

}
