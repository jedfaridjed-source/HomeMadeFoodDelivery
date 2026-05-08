import { Component, AfterViewInit, OnDestroy, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CartService } from '../services/cart.service';
import { ClientService } from '../services/client.service';
import { OrderService } from '../services/order.service';
import { Router } from '@angular/router';
import { PlatService } from '../services/plat.service';
import { koujinaService } from '../services/koujina.service';
import Swal from 'sweetalert2';
import { LivreurService } from '../services/livreur.service';
import { getDistance } from 'geolib';
import * as L from 'leaflet';
import { mapService } from '../services/map-service.service';
import { SocketService } from '../services/socket.service';

@Component({
  selector: 'app-livraison-form',
  templateUrl: './livraison-form.component.html',
  styleUrls: ['./livraison-form.component.css']
})
export class LivraisonFormComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapComponent') mapComponent: any;
  products: any = []
  product: any = {}
  grandTotal: number = 0;
  clientForm!: FormGroup
  client: any = {}
  clientId: any;
  livreur: any = {}
  prixDelivery: number = 0
  livreurAdresse: any;
  deliveryAdress: any
  adresse: any = {}
  onLigneLivreur: any = []
  livreurs: any = []
  livreurCoordinates: any;
  koujinaAdress: any = {}
  livreurId: any
  orders: any = []
  koujinaId: any
  currentTime: Date = new Date()
  endTime: Date | undefined;
  showMap: Boolean = false
  total: number = 0
  productTotal: number = 0
  storedProducts: any = []
  order: any = {};
  constructor(private cartService: CartService,
    private formBuilder: FormBuilder,

    private clientService: ClientService,
    private orderService: OrderService,
    private route: Router,
    private koujinaService: koujinaService,
    private livreurService: LivreurService,
    private platService: PlatService,
    private mapService: mapService,
    private socketService: SocketService) {

    // Subscribe to position changes in the constructor
    // this.mapService.positionChanged.subscribe((newPosition: any) => {
    //   console.log('New position:', newPosition);

    // });

    this.clientForm = this.formBuilder.group({
      name: [""],
      tel: [""],
      email: ["", [Validators.required, Validators.email]],
      reception: [""],
      adresse: [""]
    })
  }

  ngOnInit() {
    this.adresse = localStorage.getItem('address');
    this.adresse = JSON.parse(this.adresse);


    // this.products = localStorage.getItem('order')
    // this.products = JSON.parse(this.products)





  }
  ngAfterViewInit(): void {
    this.storedProducts = JSON.parse(localStorage.getItem('order')!);
    console.log(this.storedProducts.products, 'stored');
  this.storedProducts=this.storedProducts.products
    if (this.storedProducts) {
      
      this.storedProducts.forEach((storedProduct: any) => {
        if (storedProduct.cathegorie === 'ftour' || storedProduct.cathegorie === 'deal') {
          this.livreurId = storedProduct.deliveryMan;
          console.log(this.livreurId);
          this.products = storedProduct.products;
          console.log(this.products, 'products');
  
          this.grandTotal = 0;
          let totalDistance = 0;
  
          this.products.forEach((product: any) => {
            const deliveryAddress = product.deliveryAddress;
            const koujinaAddress = product.koujinaAddress;
  
            const distance = getDistance(
              { latitude: koujinaAddress.lat, longitude: koujinaAddress.lon },
              { latitude: deliveryAddress.lat, longitude: deliveryAddress.lon }
            );
  
            totalDistance += distance;
          });
  
          this.prixDelivery = 0;
  
          if (totalDistance <= 10000) {
            this.prixDelivery = 4;
          } else if (totalDistance <= 15000) {
            this.prixDelivery = 7;
          } else if (totalDistance <= 30000) {
            this.prixDelivery = 15;
          } else if (totalDistance <= 40000) {
            this.prixDelivery = 30;
          } else {
            alert('Le prix sera fixé par le livreur');
            this.prixDelivery = 0;
          }
  
          this.products.forEach((product: any) => {
            this.productTotal = product.total;
            this.productTotal = Math.round(this.productTotal * 100) / 100;
            this.grandTotal += this.productTotal;
  
            console.log("Item Total for Product:", this.productTotal);
            console.log("Grand Total:", this.grandTotal);
            console.log("Prix delivery:", this.prixDelivery);
          });
        } else if (storedProduct.cathegorie === 'surCommande' || storedProduct.cathegorie === 'kamia') {
          console.log(storedProduct);
          this.products.push(storedProduct)
          this.adresse=JSON.parse(localStorage.getItem('address')!)
          this.grandTotal = 0;
          let totalDistance = 0;
  
          this.products.forEach((product: any) => {
            const deliveryAddress = this.adresse;
            const koujinaAddress = product.koujinaAddress;
  console.log(deliveryAddress,'delivery adresse');
  
            const distance = getDistance(
              { latitude: koujinaAddress.lat, longitude: koujinaAddress.lon },
              { latitude: deliveryAddress.lat, longitude: deliveryAddress.lon }
            );
  
            totalDistance += distance;
          });
          
          if (totalDistance <= 10000) {
            this.prixDelivery = 4;
          } else if (totalDistance <= 20000) {
            this.prixDelivery = 8;
          } else if (totalDistance <= 30000) {
            this.prixDelivery = 15;
          } else if (totalDistance <= 40000) {
            this.prixDelivery = 30;
          } else if (totalDistance>= 60000) {
            this.prixDelivery = 50
          } else if (totalDistance >=100000) {
            this.prixDelivery = 100
          } else {
            alert('Le prix sera fixé par le livreur');
            this.prixDelivery = 0;
          }
          this.products.forEach((product: any) => {
            this.productTotal = product.total;
            this.productTotal = Math.round(this.productTotal * 100) / 100;
            this.grandTotal += this.productTotal;
  
            console.log("Item Total for Product:", this.productTotal);
            console.log("Grand Total:", this.grandTotal);
            console.log("Prix delivery:", this.prixDelivery);
          });
        } else {
          console.log('No products found in local storage');
        }
      });
    } else {
      console.log('No stored products found');
    }
  }
  

  // ngAfterViewInit(): void {
  //   const storedProducts = localStorage.getItem('order');

  //   if (storedProducts) {
  //     this.products = JSON.parse(storedProducts);
  //     console.log(this.products,'products');

  //     this.grandTotal = 0; // Initialize grand total to zero

  //     this.products.forEach((product: any) => {
  //       const deliveryAdress = product.deliveryAdress;
  //       const koujinaAdresse = product.koujinaAdresse;

  //       const distance = getDistance(
  //         { latitude: koujinaAdresse.lat, longitude: koujinaAdresse.lon },
  //         { latitude: deliveryAdress.lat, longitude: deliveryAdress.lon }
  //       );

  //       let prixDelivery = 0; // Initialize delivery price to zero

  //       if (distance <= 5000) {
  //         prixDelivery = 4;
  //       } else if (distance <= 9000) {
  //         prixDelivery = 7;
  //       } else if (distance <= 20000) {
  //         prixDelivery = 15;
  //       } else if (distance <= 30000) {
  //         prixDelivery = 30;
  //       } else {
  //         alert('Le prix sera fixé par le livreur');
  //         prixDelivery = 0;
  //       }

  //       // Add prixDelivery property to each product
  //       product.prixDelivery = prixDelivery;

  //       // Calculate the total for the current product including delivery
  //       let productTotal = product.total + prixDelivery;

  //       // Round the product total to 2 decimal places
  //       productTotal = Math.round(productTotal * 100) / 100;

  //       // Add the rounded product total to the grand total
  //       this.grandTotal += productTotal;

  //       console.log("Item Total for Product:", productTotal);
  //       console.log("Grand Total:", this.grandTotal);
  //     });
  //   } else {
  //     console.log('No products found in local storage');
  //   }
  // }




  ngOnDestroy() {
    this.cartService.removeAllCart()
  }
  changePos() {

    this.adresse = localStorage.getItem('address');
    this.adresse = JSON.parse(this.adresse);
    this.clientForm.patchValue({ adresse: this.adresse });
    this.clientForm.updateValueAndValidity();
  }

  deleteItem(id: any) {
    const orders = localStorage.getItem('order');

    if (orders) {
      // Parse the stored array
      let products = JSON.parse(orders);

      // Find the index of the object with the matching ID
      const index = products.findIndex((product: any) => product._id === id);

      // If the object with the given ID is found, remove it from the array
      if (index !== -1) {
        products.splice(index, 1);

        // Update the localStorage with the modified array
        localStorage.setItem('order', JSON.stringify(products));
        window.location.reload()
      } else {
        console.log('Object with ID', id, 'not found in the array.');
      }
    } else {
      console.log('No products found in local storage.');
    }
  }


  clientFunc() {
    console.log(this.products, 'products');
    console.log(this.client, 'client');

if (this.storedProducts.deliveryMan) {
  
  const groupedProducts: { [livreurId: string]: any[] } = {};
  const livreurId = this.storedProducts.deliveryMan;
  // Group products by livreurId
  this.products.forEach((product: any) => {
      this.product = product

      if (!groupedProducts[livreurId]) {
          groupedProducts[livreurId] = [];
      }

      groupedProducts[livreurId].push(product);
  });

  let client = {
      name: this.client.name,
      tel: this.client.tel,
      email: this.client.email,
      address: this.adresse
  };

  this.clientService.signup(client).subscribe((response) => {
      console.log(response);

      this.endTime = new Date(this.currentTime.getTime() + 40 * 60000);
      console.log(this.endTime, 'endtime');

      if (response.message === 'Welcome') {
          this.clientId = response.client.id;

          // Step 1: Process orders for each livreur
          Object.entries(groupedProducts).forEach(([livreurId, productsGroup]) => {
              const orderData = {
                  clientId: this.clientId,
                  deliveryAdresse: this.adresse,
                  products: productsGroup,
                  prixDelivery: this.prixDelivery,
                  livreur : livreurId,
                  total: this.grandTotal,
                  endTime: this.endTime,
                  koujinaId: this.product.koujinaId
              };

              // Send orderData to the server or perform any necessary action
              this.processOrder(orderData, livreurId);
          });
      } else if (response.message === 'Email exists') {
          let id = response.client._id;
          this.clientService.getclientById(id).subscribe((res) => {
              if (res.client) {
                this.clientId = res.client._id
                  let adressClient = res.client.address;

                  Swal.fire({
                      title: `Adresse Enregistrer${adressClient.display_name}`,
                      text: `Adresse Actuel${this.adresse.display_name}`,
                      titleText: 'choisissez adresse de livraison',
                      showConfirmButton: true,
                      confirmButtonText: 'Adresse Enregistrer',
                      showCancelButton: true,
                      cancelButtonText: 'Adresse De Actuel',
                      allowOutsideClick: false
                  }).then((result) => {
                      if (result.isConfirmed) {
                          Object.entries(groupedProducts).forEach(([livreurId, productsGroup]) => {
                              const orderData = {
                                  clientId: this.clientId,
                                  deliveryAddress: res.client.adresse,
                                  products: productsGroup,
                                  prixDelivery: this.prixDelivery,
                                  total: this.grandTotal,
                                  livreur : livreurId,
                                  endTime: this.endTime,
                                  koujinaId: this.product.koujinaId
                              };

                              // Send orderData to the server or perform any necessary action
                              this.processOrder(orderData, livreurId);
                          });
                      } else {
                          Object.entries(groupedProducts).forEach(([livreurId, productsGroup]) => {
                              const orderData = {
                                  clientId: this.clientId,
                                  products: productsGroup,
                                  livreur : livreurId,
                                  deliveryAddress: this.adresse,
                                  prixDelivery: this.prixDelivery,
                                  total: this.grandTotal,
                                  endTime: this.endTime,
                                  koujinaId: this.product.koujinaId
                              };

                              // Send orderData to the server or perform any necessary action
                              this.processOrder(orderData, livreurId);
                          });
                      }
                  });
              }
          });
      } else {
          Swal.fire({
              icon: 'error',
              title: 'Unknown error',
              timer: 2000
          }).then(() => {
              window.location.reload();
          });
      }
  });
}     const groupedProducts: { [koujinaId: string]: any[] } = {};

this.products.forEach((product: any) => {
    const koujinaId = product.koujinaId;

    if (!groupedProducts[koujinaId]) {
        groupedProducts[koujinaId] = [];
    }

    groupedProducts[koujinaId].push(product);
});

let client = {
    name: this.client.name,
    tel: this.client.tel,
    email: this.client.email,
    address: this.adresse
};

this.clientService.signup(client).subscribe((response) => {
    console.log(response);

    this.endTime = new Date(this.currentTime.getTime() + 40 * 60000);
    console.log(this.endTime, 'endtime');

    if (response.message === 'Welcome') {
        this.clientId = response.client.id;

        // Step 1: Process orders for each koujinaId
        Object.entries(groupedProducts).forEach(([koujinaId, productsGroup]) => {
            const orderData = {
                clientId: this.clientId,
                deliveryAdresse: this.adresse,
                products: productsGroup,
                prixDelivery: this.prixDelivery,
                total: this.grandTotal,
                endTime: this.endTime,
                koujinaId: koujinaId
            };

            // Send orderData to the server or perform any necessary action
            this.processOrderKoujina(orderData, koujinaId);
        });
    } else if (response.message === 'Email exists') {
        let id = response.client._id;
        this.clientService.getclientById(id).subscribe((res) => {
            if (res.client) {
                this.clientId = res.client._id
                let adressClient = res.client.address;

                Swal.fire({
                    title: `Adresse Enregistrer${adressClient.display_name}`,
                    text: `Adresse Actuel${this.adresse.display_name}`,
                    titleText: 'choisissez adresse de livraison',
                    showConfirmButton: true,
                    confirmButtonText: 'Adresse Enregistrer',
                    showCancelButton: true,
                    cancelButtonText: 'Adresse De Actuel',
                    allowOutsideClick: false
                }).then((result) => {
                    if (result.isConfirmed) {
                        Object.entries(groupedProducts).forEach(([koujinaId, productsGroup]) => {
                            const orderData = {
                                clientId: this.clientId,
                                deliveryAddress: res.client.adresse,
                                products: productsGroup,
                                prixDelivery: this.prixDelivery,
                                total: this.grandTotal,
                                endTime: this.endTime,
                                koujinaId: koujinaId
                            };

                            // Send orderData to the server or perform any necessary action
                            this.processOrderKoujina(orderData, koujinaId);
                        });
                    } else {
                        Object.entries(groupedProducts).forEach(([koujinaId, productsGroup]) => {
                            const orderData = {
                                clientId: this.clientId,
                                products: productsGroup,
                                deliveryAddress: this.adresse,
                                prixDelivery: this.prixDelivery,
                                total: this.grandTotal,
                                endTime: this.endTime,
                                koujinaId: koujinaId
                            };

                            // Send orderData to the server or perform any necessary action
                            this.processOrderKoujina(orderData, koujinaId);
                        });
                    }
                });
            }
        });
    } else {
        Swal.fire({
            icon: 'error',
            title: 'Unknown error',
            timer: 2000
        }).then(() => {
            window.location.reload();
        });
    }
});
}


processOrder(orderData: any, livreurId: string) {
  console.log(orderData,'order data processed');
  console.log(livreurId,'livreur id ');
  
  
  let nbrOrder = 1
  let orderNumber = {nbrOrder : nbrOrder , client: orderData.clientId }
  console.log(orderData,'order data send');
  
    // Add additional logic if needed
    this.orderService.addOrder(orderData).subscribe((data: any) => {
        console.log(data, 'add order');

        if (data.message === 'Order created successfully') {
            Swal.fire({
                icon: 'success',
                title: 'Votre commande est créée',
                timer: 3000
            }).then(() => {
                this.sendNotification();
                localStorage.getItem('order');
                localStorage.removeItem('order');
                 this.cartService.removeAllCart();
                 orderData.products.forEach((product:any) => {
                  this.koujinaService.updateorderCount(product.koujinaId,orderNumber).subscribe((response)=>{
                    console.log(response,'order count');
                    
                   })
                 });
                 
                this.route.navigate([`client-profile/${this.clientId}`]);
            });
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Erreur de commande, prière de nous contacter par téléphone.',
                timer: 3000
            });
        }
    });
}
processOrderKoujina(orderData: any, koujinaId: string) {
  console.log(orderData,'order data processed koujina');
  console.log(koujinaId,'livreur id ');
  
  
  let nbrOrder = 1
  let orderNumber = {nbrOrder : nbrOrder , client: orderData.clientId }
  console.log(orderData,'order data send');
  
    // Add additional logic if needed
    this.orderService.addOrder(orderData).subscribe((data: any) => {
        console.log(data, 'add order');

        if (data.message === 'Order created successfully') {
            Swal.fire({
                icon: 'success',
                title: 'Votre commande est créée',
                timer: 3000
            }).then(() => {
               
                localStorage.getItem('order');
                localStorage.removeItem('order');
                 this.cartService.removeAllCart();
                 orderData.products.forEach((product:any) => {
                  this.koujinaService.updateorderCount(product.koujinaId,orderNumber).subscribe((response)=>{
                    console.log(response,'order count');
                    
                   })
                 });
                 
                this.route.navigate([`client-profile/${this.clientId}`]);
            });
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Erreur de commande, prière de nous contacter par téléphone.',
                timer: 3000
            });
        }
    });
}

// clientFunc() {
//   console.log(this.products, 'products');
//   console.log(this.client, 'client');
// this.products.forEach((product:any) => {
//   this.product =  product
// });
//   let groupedProducts: { [key: string]: any[] } = {};

//   // Check if any product has category 'ftour' or 'deal'
//   if (this.products.some((product: any) => product.cathegorie === 'ftour' || product.cathegorie === 'deal')) {
//       // Group products by livreurId
//       const livreurId = this.storedProducts.deliveryMan;
//       this.groupProductsByLivreurId(groupedProducts, livreurId);
//   } else {
//       // Group products by koujinaId
//       this.groupProductsByKoujinaId(groupedProducts);
//   }

//   let client = {
//       name: this.client.name,
//       tel: this.client.tel,
//       email: this.client.email,
//       address: this.adresse
//   };

//   // Signup or fetch client based on response
//   this.clientService.signup(client).subscribe((response) => {
//       console.log(response);

//       this.endTime = new Date(this.currentTime.getTime() + 40 * 60000);
//       console.log(this.endTime, 'endtime');

//       if (response.message === 'Welcome') {
//           this.clientId = response.client.id;

//           // Step 1: Process orders for each group
//           Object.entries(groupedProducts).forEach(([key, productsGroup]) => {
//               const orderData = {
//                   clientId: this.clientId,
//                   deliveryAdresse: this.adresse,
//                   products: productsGroup,
//                   prixDelivery: this.prixDelivery,
//                   livreur: key, // Use the key as livreurId or koujinaId
//                   total: this.grandTotal,
//                   endTime: this.endTime,
//                   koujinaId: this.product.koujinaId
//               };

//               // Send orderData to the server or perform any necessary action
//               this.processOrder(orderData, key);
//           });
//       } else if (response.message === 'Email exists') {
//         let id = response.client._id;
//         console.log(id,'id client');
        
//           // If email already exists, fetch client details and continue logic
//           this.clientService.getclientById(id).subscribe((res) => {
//               if (res.client) {
//                   this.clientId = res.client._id;
//                   console.log(this.clientId, 'Client ID from existing user');
                  

//                   // Step 1: Process orders for each group
//                   Object.entries(groupedProducts).forEach(([key, productsGroup]) => {
//                       const orderData = {
//                           clientId: this.clientId,
//                           deliveryAdresse: this.adresse,
//                           products: productsGroup,
//                           prixDelivery: this.prixDelivery,
//                           livreur: key, // Use the key as livreurId or koujinaId
//                           total: this.grandTotal,
//                           endTime: this.endTime,
//                           koujinaId: this.product.koujinaId
//                       };

//                       // Send orderData to the server or perform any necessary action
//                       this.processOrder(orderData, key);
//                   });
//               }
//           });
//       } else {
//           // Handle unknown error
//           Swal.fire({
//               icon: 'error',
//               title: 'Unknown error',
//               timer: 2000
//           }).then(() => {
//               window.location.reload();
//           });
//       }
//   });
// }

// Helper function to group products by livreurId
groupProductsByLivreurId(groupedProducts: { [key: string]: any[] }, livreurId: string) {
  if (!groupedProducts[livreurId]) {
      groupedProducts[livreurId] = [];
  }
  this.products.forEach((product: any) => {
      groupedProducts[livreurId].push(product);
  });
}

// Helper function to group products by koujinaId
groupProductsByKoujinaId(groupedProducts: { [key: string]: any[] }) {
  this.products.forEach((product: any) => {
      const koujinaId = product.koujinaId;
      if (!groupedProducts[koujinaId]) {
          groupedProducts[koujinaId] = [];
      }
      groupedProducts[koujinaId].push(product);
  });
}




  sendNotification() {
   


    this.order = localStorage.getItem('order') || '[]'
 
    
    this.order = JSON.parse(this.order)
    console.log(this.order);
    const deliveryManId = this.order.deliveryMan;
    let message = '3andek commande'
    this.socketService.joinLivreurRoom(deliveryManId)
    this.socketService.emitNotification(deliveryManId, message);
    this.order.products.forEach((product: any) => {

        const koujinaId = product.koujinaId;
        
        this.socketService.joinKoujinaRoom(koujinaId);
    
        
        this.socketService.emitNotification(koujinaId, message);
      });
   
    

  }

}
