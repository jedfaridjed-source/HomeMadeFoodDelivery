import { Component } from '@angular/core';
import { ClientService } from '../services/client.service';
import { ActivatedRoute } from '@angular/router';
import { OrderService } from '../services/order.service';
import { koujinaService } from '../services/koujina.service';
import { Observable, Subscription, map, takeWhile, timer } from 'rxjs';
import { FormBuilder, FormGroup } from '@angular/forms';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { SocketService } from '../services/socket.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { LivreurService } from '../services/livreur.service';

@Component({
  selector: 'app-client-profile',
  templateUrl: './client-profile.component.html',
  styleUrls: ['./client-profile.component.css'],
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
export class ClientProfileComponent {
  selectedFile: any;
  imageUrl!: any
  client: any = {}
  orders: any = []
  order: any = {}
  lastOrder: any = {}
  lastOrders: any = []
  koujinaIds: any = []
  id: any;
  total: any;
  totalSumLast: any;
  koujinas: any = []
  displayAddress: boolean = false
  clock: any
  countdownMinutes: number = 25;
  dateDepasser: boolean = false
  pastOrders: any = []
  finishedOrders: any = []
  totalSumPast: any;
  clientForm!: FormGroup
  products: any = []
  livreur: any = {}
  endTime: any
  notifications: any[] = [];
  notificationSubscription: Subscription;
  chronoFormat: string | undefined;
  remainingTimeMap: Map<string, Observable<number>> = new Map<string, Observable<number>>();
  remainingTime: Observable<number> | undefined;
  livreurId: any;
  koujinaId: any;
  koujina: any = {}
  prixDelivery : number = 0

  constructor(private clientService: ClientService,
    private activatedRoute: ActivatedRoute,
    private orderService: OrderService,
    private koujinaService: koujinaService,
    private formBuilder: FormBuilder,
    private socketService: SocketService,
    private snackBar: MatSnackBar,
    private livreurService: LivreurService) {


    this.notificationSubscription = this.socketService.onNotification().subscribe({

      next: (notification) => {
        if (notification) {
          const { message, id } = notification;
          this.notifications.push({ notification, active: true });
          console.log(this.notifications, 'notifications');
          if (message === 'delivered') {
            this.rating()
          }
          this.showNotification(message);

          this.playNotificationSound();
        }
      },
      error: (error) => {
        console.error('Error in notification subscription:', error);
      }
    });

    this.clientForm = this.formBuilder.group({
      pwd: [''],
      name: [''],
      tel: [''],

    })

  }


  ngOnInit() {


    const id = this.activatedRoute.snapshot.params['id'];
    // console.log(id);

    this.clientService.getclientById(id).subscribe((response) => {
      // console.log(response.client);
      this.client = response.client;
      localStorage.setItem('client', JSON.stringify(this.client))
      this.id = this.client._id;
      // console.log(this.id);
      this.socketService.joinLivreurRoom(this.id)



      this.orderService.getOrdersByClientId(this.id).subscribe((response) => {
        this.orders = response.orders;
        console.log(this.orders);


        this.orders.forEach((order: any) => {

          
          this.livreurId = order.livreur

          if (this.livreurId) {
            this.livreurService.getLivreurById(this.livreurId).subscribe((livreur)=>{
              this.livreur = livreur.livreur
              console.log(this.livreur);
              
            })
            this.endTime = order.endTime
            console.log(this.endTime, 'endtime order');
  
            this.socketService.joinLivreurRoom(this.livreurId)
          }
       
      
        });

        this.lastOrders = [];
        this.pastOrders = [];
        const currentDate = new Date();

        this.orders.forEach((order: any) => {
          this.endTime = new Date(order.endTime)
          console.log(this.endTime, 'endtime last order');
          // Set displayAddress property for each order
          // order.displayAddress = order.status === 'sending';

          const dateFromTimestamp = new Date(order.createdAt * 1000);
          this.prixDelivery = order.prixDelivery
          if (this.isSameDay(currentDate, dateFromTimestamp) && order.status != 'delivered' && order.status != 'refused') {
            order.productList.forEach((product: any) => {
             
              this.lastOrders.push({
                order: {
                  id: order._id,
                  clientId: order.clientId,
                  status: order.status,
                  createdAt: order.createdAt,
                  order: order.endTime,
                  prixDelivery: order.prixDelivery,
                  deliveryAddress : order.deliveryAddress

                  // displayAddress: order.displayAddress, 
                },
                product: product,
              });
              console.log(this.lastOrders);
              
            });
            this.lastOrders = this.lastOrders.filter((order: any) => order.status !== 'delivered' );
            this.totalSumLast = this.lastOrders.reduce((acc: any, lastOrder: any) => {
              return acc + (lastOrder.product.total && typeof lastOrder.product.total === 'number' ? lastOrder.product.total : 0);
            }, 0);
            const uniqueKoujinaIds = new Set<string>();

            this.lastOrders.forEach((order: any) => {
              this.endTime = this.endTime.getTime();
              console.log(this.endTime, 'endtime client');



              this.remainingTime = this.calculateRemainingTime(this.endTime);
              this.remainingTimeMap.set(order.order.id, this.remainingTime);

              this.remainingTime.subscribe(remainingTime => {
                // minutes = Math.floor(remainingTime / (1000 * 60));
                // const seconds = Math.floor((remainingTime % (1000 * 60)) / 1000);
                // console.log(`Remaining time for order ${order.order.id}: ${remainingTime}`);
                // Update your UI or any other logic based on the remaining time
              });
              this.koujinaIds.push(order.product.koujinaId);


              if (order.product.koujinaId && !uniqueKoujinaIds.has(order.product.koujinaId)) {
                uniqueKoujinaIds.add(order.product.koujinaId);

                this.koujinaService.getkoujinaById(order.product.koujinaId).subscribe((data) => {
                  // console.log(data, 'koujina id ');
                  this.koujinas.push(data.koujina);
                  // console.log(this.koujinas, 'koujinas');
                });
              }
            });
            // console.log(this.totalSumLast,'totalsumlast');
          } else {

            //  order.productList.forEach((product: any) => {

            this.pastOrders.push({
              order: {
                id: order._id,
                clientId: order.clientId,
                status: order.status,
                createdAt: order.createdAt,
                reglement: order.modePaiement,
                prixDelivery: order.prixDelivery,
                total: order.total,
                productList: order.productList
              },
              // product: product,
              // koujinaId: product.koujinaId,

            });

            console.log(this.pastOrders, 'pastOrders');


            // });
            this.totalSumPast = this.pastOrders.reduce((acc: any, pastOrder: any) => {
              return acc + (pastOrder.order.total && typeof pastOrder.order.total === 'number' ? pastOrder.order.total : 0);
            }, 0);
          }
        });


      });

      // this.getOrder()


    })



  }
  getOrderId(id: any) {
    console.log(id);

    this.orderService.getOrderById(id).subscribe((response) => {
      this.order = response.order




      this.order.productList.forEach((product: any) => {
        this.koujinaId = product.koujinaId
        this.koujinaService.getkoujinaById(this.koujinaId).subscribe((res) => {
          this.koujina = res.koujina
          console.log(this.koujina, 'koujinanan');
          product.koujina = this.koujina
        })
        console.log(product, 'product');

        this.products.push({ product });
      });
    })
  }


  rating() {
    Swal.fire({
      title: 'Noty ellivreur',
      input: 'range',
      allowOutsideClick: false,
      inputAttributes: {
        min: '1',
        max: '5',
        step: '1',
        value: '3'
      },
      inputValue: '3',
      showCancelButton: true,
      cancelButtonText: 'Annuler',
      confirmButtonText: 'Envoyer',
      inputValidator: (value) => {
        if (!value) {
          return 'You need to select a rating';
        }
        return null; // Return null if validation passed
      }
    }).then((result: SweetAlertResult<string>) => {
      if (result.isConfirmed) {

        const rating = { rating: result.value, client: this.id };


        this.livreurService.addRating(this.livreurId, rating).subscribe((result) => {
          console.log(result, 'livreur rating');
          if (result.message==='deja aimer') {
            
          }
        });
        console.log('Rating:', rating);
        // You can perform further actions with the rating here
      }
    });
  }
  calculateRemainingTime(endTime: any): Observable<number> {
    return timer(0, 1000).pipe(
      map(() => {
        const currentTime = new Date().getTime();
        const endTimeMs = endTime
        return Math.max(0, endTimeMs - currentTime); // Ensure remaining time doesn't go negative
      }),
      takeWhile(remainingTime => remainingTime > 0) // Stop emitting when remaining time reaches 0
    );
  }
  padZero(num: number): string {
    return num < 10 ? `0${num}` : `${num}`;
  }

  getOrder() {
    console.log(this.id);

    this.orderService.getOrdersByClientId(this.id).subscribe((response) => {
      console.log(response, 'order client');
      this.orders = response.orders
      console.log(this.orders);
      this.orders.forEach((order: any) => {
        if (order.status != 'delivered' && order.status != 'refused') {
          this.lastOrders.push(order)
          console.log(this.lastOrders, 'lastOrders');
          let livreurId = order.livreur
          this.livreurService.getLivreurById(livreurId).subscribe((response) => {
            this.livreur = response.livreur
          })
        } else {
          this.pastOrders = this.pastOrders.filter((order: any) => order.status !== 'delivered' && order.status !== 'refused' && order.status !== 'finished');
        }
        console.log(this.lastOrders, 'last>Orders2');
        console.log(this.pastOrders, 'pastOrders');


      });
      // this.orders.forEach((order : any) => {
      //   const currentDate = new Date();
      //   const dateFromTimestamp = new Date(order.createdAt * 1000);

      //   if (this.isSameDay(currentDate, dateFromTimestamp) && 
      //   order.status != 'delivered' || order.status != 'finished'|| order.status != 'refused' || order.status != 'annuler' )
      //    {
      //     this.orders.push(order)

      //     let livreurId = order.livreur
      //     console.log(livreurId);


      //     this.livreurService.getLivreurById(livreurId).subscribe((reponse)=>{
      //       this.livreur=reponse.livreur
      //     })
      //     order.productList.forEach((product:any) => {
      //       this.products.push(product)
      //     });
      //   }
      // });

    })

  }
  ngOnDestroy(): void {
    // Unsubscribe from notification subscription to avoid memory leaks
    this.notificationSubscription.unsubscribe();
  }


  isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  getKoujinaName(index: number): string {
    const koujina = this.koujinas[index];
    return koujina ? koujina.name : '';
  }
  getKoujinaTel(index: number): string {
    const koujina = this.koujinas[index];
    return koujina ? koujina.tel : '';
  }

  getKoujinaFullAddress(index: number): string {
    const koujina = this.koujinas[index];
    if (koujina && koujina.address) {
      const { display_name } = koujina.address;
      return `${display_name}`;
    } else {
      return '';
    }
  }

  openMap(index: any) {
    const address = this.koujinas[index].address.display_name
    // console.log(address);


    // Construct the maps URI with the address
    // const mapsUri = `geo:0,0?q=${encodeURIComponent(address)}`;
    const fallbackUrl = `https://maps.google.com?q=${encodeURIComponent(address)}`;


    // Open the default map application
    window.open(fallbackUrl, '_blank');

  }


  clientEditFunc(id: any) {
    // console.log(id);
    // console.log(this.client,'client');
    // console.log(this.clientForm,'client form');

    this.clientService.updateClient(this.client).subscribe((response) => {
      // console.log(response ,'client edit');

      if (response.message === 'Client not found') {
        Swal.fire({
          icon: 'error',
          title: 'Erreur 404',
          timer: 2500
        })
      } else if (response.message === 'Internal server error') {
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
      // this.platForm.patchValue({ img: this.selectedFile});
      // this.platForm.updateValueAndValidity();
    }
  }

  getOrderStatusClass(status: string): string {

    switch (status) {
      case 'sending':
        return 'sending';
      case 'received':
        return 'received';
      case 'traitement':
        return 'traitement';
      case 'recuperation':
        return 'recuperation';
      case 'delivered':
        return ' delivered';
      case 'acceptedByLivreur':
        return ' acceptedByLivreur';
      case 'acceptedByKoujina':
        return 'acceptedByKoujina';
      case 'refused':
        return 'refused';
      case 'finished':
        return 'finished';
      case 'annuler':
        return 'annuler';
      default:
        return 'unknown status';
    }
  }

  showNotification(message: string) {

    let snackBarRef = this.snackBar.open(message, 'accepter', {
      horizontalPosition: 'end',
      verticalPosition: 'top',

    });
    snackBarRef.onAction().subscribe(() => {
      this.getOrder()
      window.location.reload()
      snackBarRef.dismiss();
    });
  }

  playNotificationSound(): void {
    const audio = new Audio('http://localhost:3000/notificationSound.mp3');
    audio.play()

      .catch(error => {
        console.error('Failed to play notification sound:', error);
      })
  }
}
