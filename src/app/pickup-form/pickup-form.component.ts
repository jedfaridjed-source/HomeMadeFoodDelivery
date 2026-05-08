import { Component } from '@angular/core';
import { CartService } from '../services/cart.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Location } from '@angular/common';
import { ClientService } from '../services/client.service';
import { OrderService } from '../services/order.service';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { koujinaService } from '../services/koujina.service';
import { PlatService } from '../services/plat.service';




@Component({
  selector: 'app-pickup-form',
  templateUrl: './pickup-form.component.html',
  styleUrls: ['./pickup-form.component.css']
})
export class PickupFormComponent {
  products: any = []
  item: any = {}
  grandTotal: number = 0;
  clientForm!: FormGroup
  client: any = {}
  clientId: any;
  constructor(private cartService: CartService,
    private formBuilder: FormBuilder,
    private location: Location,
    private clientService: ClientService,
    private orderService: OrderService,
    private route: Router,
    private koujinaService : koujinaService,
    private platService : PlatService) {
    this.clientForm = this.formBuilder.group({
      name: [""],
      tel: [""],
      email: ["", [Validators.required, Validators.email]],
      reception: [""]
    })
  }
  ngOnInit() {
    this.products = localStorage.getItem('order')
    this.products = JSON.parse(this.products)
    // this.grandTotal = this.cartService.getTotalPrice();
    this.products.map((item: any) => {
      this.grandTotal += item.total || item.total;

      if (window.location.pathname === '/pickup-form') {
        this.client = ({ reception: 'pick-up' });
      } else {
        this.client = ({ reception: 'livraison' });
      }

      


    })
   

  }

 
  clientFunc() {
    // console.log(this.products, 'products');
  
    // console.log(this.client, 'client');
    const groupedProducts: { [koujinaId: string]: any[] } = {};
    
    // Group products by koujinaId
    this.products.forEach((product: any) => {
      const koujinaId = product.koujinaId;
      if (!groupedProducts[koujinaId]) {
        groupedProducts[koujinaId] = [];
      }
      groupedProducts[koujinaId].push(product);
      // console.log(groupedProducts, 'grouped products');
    });
  
    // Signup the client
    this.clientService.signup(this.client).subscribe((response) => {
      // console.log(response);
  
      if (response.message === 'Welcome') {
        this.clientId = response.client.id;
  
        // Iterate over the grouped products and create an order for each group
        Object.entries(groupedProducts).forEach(([koujinaId, productsGroup]) => {
          const orderData = {
            clientId: this.clientId,
            products: productsGroup,
            koujinaId: koujinaId,
          };
  
          this.orderService.addOrder(orderData).subscribe((data: any) => {
            // console.log(data, 'add order');
  
            if (data.message === 'Order created successfully') {
         
           
              Swal.fire({
                icon: 'success',
                title: 'Votre commande est créée',
                timer: 3000
              }).then(() => {
                localStorage.getItem('order');
                localStorage.removeItem('order');
                this.cartService.removeAllCart();
                this.cartService.removeAllCart()
              }).then(() => {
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
        });
  
      } else if (response.message === 'Email exists') {
  
        let id = response.client._id;
        // console.log(id, 'id');
  
        this.clientService.getclientById(id).subscribe((res) => {
          // console.log(res, 'Client by ID');
  
          // Iterate over the grouped products and create an order for each group
          Object.entries(groupedProducts).forEach(([koujinaId, productsGroup]) => {
            const orderData = {
              clientId: res.client._id,
              products: productsGroup,
              koujinaId: koujinaId,
            };
  
            this.orderService.addOrder(orderData).subscribe((data: any) => {
              // console.log(data, 'add order');
  
              if (data.message === 'Order created successfully') {
                Swal.fire({
                  icon: 'success',
                  title: 'Votre commande est créée',
                  timer: 3000
                }).then(() => {
                  localStorage.getItem('order');
                  localStorage.removeItem('order');
                }).then(() => {
                  this.route.navigate([`client-profile/${id}`]);
                });
              } else {
                Swal.fire({
                  icon: 'error',
                  title: 'Erreur de commande, prière de nous contacter par téléphone.',
                  timer: 3000
                });
              }
            });
          });
  
        });
  
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Unknown error',
          timer: 2000
        }).then(() => {
          window.location.reload()
        });
      }
    });
  }
  

}


