import { Component, OnDestroy } from '@angular/core';
import { LivreurService } from '../services/livreur.service';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { SocketService } from '../services/socket.service';
import { Observable, Subscription } from 'rxjs';
import { OrderService } from '../services/order.service';
import { ClientService } from '../services/client.service';
import { koujinaService } from '../services/koujina.service';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { MatSnackBar } from '@angular/material/snack-bar';

interface GroupedOrder {
  date: string;
  orders: any[]; // Array of orders for this date
  deliveryTotal: number; // Total delivery cost for this date
}


@Component({
  selector: 'app-livreur-page',
  templateUrl: './livreur-page.component.html',
  styleUrls: ['./livreur-page.component.css'],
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
export class LivreurPageComponent implements OnDestroy {
  
  livreur: any = {}
  livreurId: any
  livreurForm!: FormGroup
  order: any = {}
  orders: any = []
  koujinaId: any
  koujina: any = {}
  clientId: any
  client: any = {}
  productList: any = []
  product: any = {}
  finishedOrders: any = []
  koujinas: any = []
  audio: any
  notifications: any = [];
  notificationSubscription: Subscription;
  message: string = '';
  prixDelivery: number = 0
  totalSum: any
  payedOrders: any = []
  deliveryTotal: any = 0
  groupedOrders: any =[]
  constructor(private livreurService: LivreurService,
    private activatedRoute: ActivatedRoute,
    private formBuilder: FormBuilder,
    private socketService: SocketService,
    private orderService: OrderService,
    private clientService: ClientService,
    private koujinaService: koujinaService,
    private snackBar: MatSnackBar) {



    this.notificationSubscription = this.socketService.onNotification().subscribe({

      next: (notification) => {
        if (notification) {
          const { message, id } = notification;
          this.notifications.push({ notification, active: true });
          console.log(this.notifications, 'notifications');


          this.showNotification(message);

          this.playNotificationSound();
        }
      },
      error: (error) => {
        console.error('Error in notification subscription:', error);
      }
    });



    this.livreurForm = this.formBuilder.group({
      tel: [''],
      pwd: [''],
      img: ['']
    })


  }
  orderId: string | null = null
  ngOnInit() {

    let id = this.activatedRoute.snapshot.params['id']
    this.livreurId = id

    this.socketService.joinLivreurRoom(this.livreurId)
    this.livreurService.getLivreurById(id).subscribe((livreur) => {
      this.livreur = livreur.livreur
      console.log(this.livreur);

      this.notifications = JSON.parse(localStorage.getItem('notifications') || '[]')

      console.log(this.notifications);

      this.order = localStorage.getItem('order')

      this.getOrder()




    })

    // this.orderService.getOrdersByLivreurId(this.livreurId).subscribe((response) => {

    //   this.finishedOrders = response.orders.filter((order: any) => order.status === 'delivered');
    //   console.log(this.finishedOrders);
    //   this.payedOrders = response.orders.filter((order: any) => order.status === 'finished');
    //   this.payedOrders.forEach((order:any) => {
    //     this.deliveryTotal +=order.prixDelivery

    //   });
    // });
    this.orderService.getOrdersByLivreurId(this.livreurId).subscribe(response => {
      this.finishedOrders = response.orders.filter((order: any) => order.status === 'delivered');
      console.log(this.finishedOrders);
      this.payedOrders = response.orders.filter((order: any) => order.status === 'finished');
      this.groupOrdersByDate();
    });

  }

  livreurEditFunc(id: any) {

    console.log(this.livreur);

    this.livreurService.updateLivreur(this.livreur).subscribe((data) => {
      console.log(data);

      if (data.message === 'livreur not found') {
        Swal.fire({
          icon: 'error',
          title: 'Erreur 404',
          timer: 2500
        })
      } else if (data.message === 'Failed to update livreur Status') {
        Swal.fire({
          icon: 'error',
          title: 'Erreur 500',
          timer: 2500
        })
      } else {
        Swal.fire({
          icon: 'success',
          title: 'Profile mis a jour',
          timer: 2500
        })
      }

    })
  }
  ngOnDestroy(): void {
    // Unsubscribe from notification subscription to avoid memory leaks
    this.notificationSubscription.unsubscribe();
  }
  groupOrdersByDate(): void {
    this.groupedOrders = this.payedOrders.reduce((acc: GroupedOrder[], order: any) => {
      const orderDate = new Date(order.createdAt * 1000).toISOString().slice(0, 10);
      const existingGroup = acc.find((group) => group.date === orderDate);
      if (existingGroup) {
        existingGroup.orders.push(order);
        existingGroup.deliveryTotal += order.prixDelivery;
      } else {
        acc.push({
          date: orderDate,
          orders: [order],
          deliveryTotal: order.prixDelivery
        });
      }
      return acc;
    }, []);
  }
  getOrder() {


    this.orderService.getOrdersByLivreurId(this.livreurId).subscribe((response) => {
      console.log(response);
      this.orders = response.orders
      console.log(this.orders);


      this.orders.forEach((order: any) => {
        if (order.status !== 'delivered' && order.status!=='finished') {
          this.prixDelivery = order.prixDelivery



          this.order = order;
          console.log(this.order, 'order');
          this.totalSum = this.order.productList.reduce((acc: any, product: any) => {
            return acc + (product.total && typeof product.total === 'number' ? product.total : 0);
          }, 0);
          console.log(this.totalSum, 'total sum');

          this.orderId = this.order._id
          console.log(this.orderId, 'orderId1');


          let clientId = this.order.clientId;

          this.clientService.getclientById(clientId).subscribe((client) => {
            this.client = client.client;
            console.log(this.client, 'this.client');

            // Check if client address is available before accessing its properties
            if (this.client && this.client.address) {
              console.log(this.client.address.display_name, 'Client Address');
            }
          });

          this.productList = this.order.productList.map((product: any) => {
            this.product = product
            this.koujinaId = product.koujinaId;
            console.log(this.koujinaId, 'this.koujinaId');

            this.koujinaService.getkoujinaById(this.koujinaId).subscribe((koujina) => {
              if (koujina && koujina.koujina) {
                this.koujina = koujina.koujina;
                console.log(this.koujina, 'koujina.koujina');
                const existingKoujina = this.koujinas.find((k: { _id: any; }) => k._id === this.koujina._id);
                if (!existingKoujina) {
                  // Add koujina to koujinas array if it doesn't exist already
                  this.koujinas.push(this.koujina);
                }

              } else {
                console.log('Koujina does not exist or is not found.');
              }
            });
            return this.product;
          });

          if (this.order.status === 'sending') {
            console.log(this.order, 'order sending');

            this.action('acceptedByLivreur', this.orderId);
          }

        }


      });


      // if (response.orders.status  !== 'delivered') {
      //   this.order = response.order;
      //   console.log(this.order, 'order');
      //   this.orderId=this.order._id
      //   console.log(this.orderId, 'orderId1');


      //   let clientId = this.order.clientId;

      //   this.clientService.getclientById(clientId).subscribe((client) => {
      //     this.client = client.client;
      //     console.log(this.client, 'this.client');

      //     // Check if client address is available before accessing its properties
      //     if (this.client && this.client.address) {
      //       console.log(this.client.address.display_name, 'Client Address');
      //     }
      //   });

      //   this.productList = this.order.productList.map((product: any) => {
      //     this.product = product
      //     this.koujinaId = product.koujinaId;
      //     console.log(this.koujinaId, 'this.koujinaId');

      //     this.koujinaService.getkoujinaById(this.koujinaId).subscribe((koujina) => {
      //       if (koujina && koujina.koujina) {
      //           this.koujina = koujina.koujina;
      //           console.log(this.koujina, 'koujina.koujina');
      //           const existingKoujina = this.koujinas.find((k: { _id: any; }) => k._id === this.koujina._id);
      //           if (!existingKoujina) {
      //               // Add koujina to koujinas array if it doesn't exist already
      //               this.koujinas.push(this.koujina);
      //           }

      //       } else {
      //           console.log('Koujina does not exist or is not found.');
      //       }
      //   });
      //     return this.product; 
      //   });

      //   if (this.order.status==='sending') {
      //     console.log(this.order,'order sending');

      //     this.action('acceptedByLivreur', this.orderId);
      //   }

      // }
      // else{
      //   alert('no order')
      // }
    });
    // notification.active = false;




    // Unsubscribe from notifications
    // this.notificationSubscription.unsubscribe();

  }

  showNotification(message: string) {

    let snackBarRef = this.snackBar.open(message, 'accepter', {
      horizontalPosition: 'end',
      verticalPosition: 'top',

    });
    snackBarRef.onAction().subscribe(() => {


      this.getOrder()
      this.stopNotificationSound()

      snackBarRef.dismiss();
    });
  }
  playNotificationSound(): void {
    if (!this.audio) {
      this.audio = new Audio('http://localhost:3000/notificationSound.mp3');
      this.audio.loop = true; // Loop the audio
      this.audio.play(); // Play the audio
    }
  }
  stopNotificationSound() {
    // Pause the audio
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
  }


  openMapKoujina(originLat: number, originLon: number, destLat: number, destLon: number) {
    console.log(destLat, destLon);



    const mapsUri = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLon}&destination=${destLat},${destLon}`;



    window.open(mapsUri, '_blank');

  }
  openMapClient(originLat: number, originLon: number, destLat: number, destLon: number) {



    const mapsUri = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLon}&destination=${destLat},${destLon}`;



    window.open(mapsUri, '_blank');

  }


  openMapKoujinas(livreurLat: number, livreurLon: number, koujinas: any[], clientLat: number, clientLon: number) {
    // Livreur coordinates
    const origin = `${livreurLat},${livreurLon}`;

    // Client coordinates
    const destination = `${clientLat},${clientLon}`;

    // Constructing waypoints string
    let waypointsStr = '';
    koujinas.forEach(koujina => {
      const waypoint = `${koujina.address.lat},${koujina.address.lon}`;
      // Add marker for each koujina with its name as label
      waypointsStr += `&waypoints=${waypoint}`;
    });

    // Constructing client marker
    const clientMarker = `&markers=color:blue%7Clabel:C%7C${destination}`;

    // Constructing Google Maps URL
    const mapsUri = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypointsStr}${clientMarker}`;

    console.log("Google Maps URL:", mapsUri);

    window.open(mapsUri, '_blank');
  }




  action(value: any, _id: any) {
    this.socketService.emitNotification(this.client._id, value)

    if (value === 'delivered') {
      Swal.fire({
        title: 'choisissez Mode de paiement',
        input: 'select',
        allowOutsideClick: false,
        inputOptions: {
          cache: 'cache',
          card: 'card',
          ticket: 'ticket',
          cheque: 'cheque'
        },
        inputPlaceholder: 'choisissez Mode de paiement',
        showCancelButton: false,
        confirmButtonText: 'Envoyer',
        inputValidator: (value) => {
          if (!value) {
            return 'choisissez Mode de paiement';
          }
          return null; // Return null if validation passed
        }
      }).then((result: SweetAlertResult<string>) => {
        if (result.isConfirmed) {
          const selectedOption = result.value; // This will contain the selected option
          // Now you can use the selected option as needed
          this.orderService.updatePaiment(_id, selectedOption).subscribe((response) => {
            console.log(response, 'paimement');
            if (response.message === 'paiement Order updated successfully') {
              if (selectedOption === 'cache') {
                this.message = 'cacheLivreur'
              }
              if (selectedOption === 'cc') {
                this.message = 'bankPayer'
              }
              if (selectedOption === 'ticket') {
                this.message = 'tiketLivreur'
              }
              this.orderService.updateReglement(_id, this.message).subscribe((responsee) => {
                console.log(responsee, 'reglement');

              })
              this.livreurService.updateLivreurStatus('enLigne', this.livreurId).subscribe((response) => {
                console.log(response, 'livreur status ');

              })
              window.location.reload()
            }

          })
          // You can perform further actions with the selected option here
        }
      });
      this.orderService.updateOrder(_id, value).subscribe((response) => {
        console.log(response);

        if (response.message === 'Order updated successfully') {


          this.socketService.emitNotification(this.client._id, value)
        }
      })
    } else {
      this.socketService.emitNotification(this.client._id, value)
    }

    this.orderService.updateOrder(_id, value).subscribe((response) => {
      console.log(response);

      if (response.message === 'Order updated successfully') {


        this.socketService.emitNotification(this.client._id, value)
      }
    })
  }

  getplat(id: any) {
    console.log(id);

    this.orderService.getOrderById(id).subscribe((order) => {
      this.order = order.order
      console.log(this.order, 'order');

      this.productList = this.order.productList

      this.productList.forEach((product: any) => {

        this.koujinaId = product.koujinaId
        this.koujinaService.getkoujinaById(this.koujinaId).subscribe((koujina) => {
          this.koujina = koujina.koujina
          console.log(this.koujina, 'this.koujina');
          product.koujina = this.koujina.name;
        })

      });
    })

  }

  verser(id: any) {

    console.log(id, 'order');
    Swal.fire({
      title: 'Choisissez le mode de règlement',
      input: 'select',
      inputOptions: {
        'postePayer': 'Poste',
        'bankPayer': 'Bank',
        'cacheKoujina': 'Koujina',

        // Add more options as needed
      },
      inputPlaceholder: 'Sélectionner un mode de règlement',

      confirmButtonText: 'Valider',
      allowOutsideClick: false
    }).then((result) => {
      if (result.isConfirmed) {
        const selectedMode = result.value;
        console.log('Selected mode:', selectedMode);
        this.orderService.updateReglement(id, selectedMode).subscribe((responseReglement) => {
          console.log(responseReglement);

        })
        this.orderService.updatekoujinaPaiement(id, 'np').subscribe((response) => {
          console.log(response);

        })

        this.orderService.updateOrder(id, 'finished').subscribe((responseStatus) => {

          console.log(responseStatus);

        })
        // Perform actions based on the selected mode
      }

    })


  }
}
