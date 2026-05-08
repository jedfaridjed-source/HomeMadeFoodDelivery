import { Component } from '@angular/core';
import { koujinaService } from '../services/koujina.service';
import { ClientService } from '../services/client.service';
import { OrderService } from '../services/order.service';
import { PlatService } from '../services/plat.service';
import { FacturationService } from '../services/facturation.service';
import Swal from 'sweetalert2';
import { InvoiceService } from '../services/invoice.service';
import { response } from 'express';
import { LivreurService } from '../services/livreur.service';

@Component({
  selector: 'app-admin-page',
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.css']
})
export class AdminPageComponent {
  // pdfSrc = ''; // Set the PDF source dynamically
  pdfSrc = 'assets/sample.pdf';


  koujinas: any = []
  koujina: any = {}
  clients: any = []
  client: any = {}
  orders: any = []
  order: any = {}
  orderEnCours: any = []
  pickedOrders: any = []
  plats: any = []
  products: any = []
  product: any = {}
  facture: any = {}
  factures: any = []
  livreur: any = {}
  livreurs: any = []
  sendingLivreurs: any = []
  somme: any
  bayna: any
  demandeKoujinas: any = []
  finishedOrders: any = []
  factureData: any = []


  constructor(private koujianservice: koujinaService,
    private clientService: ClientService,
    private orderService: OrderService,
    private platService: PlatService,
    private facturationService: FacturationService,
    private invoiceService: InvoiceService,
    private livreurService: LivreurService) { }

  ngOnInit() {


    this.koujianservice.getkoujina().subscribe((data) => {
      console.log(data, 'koujinas');
      this.koujinas = data.koujinas

      this.koujinas.forEach((koujina: any) => {
        if (koujina.status === 'sending') {
          this.demandeKoujinas.push(koujina)
          console.log(this.demandeKoujinas, 'demande');

        }
      });




    })

    this.clientService.getclient().subscribe((response) => {
      console.log(response, 'clients');
      this.client = response

    })

    this.orderService.getorders().subscribe((responses) => {
      console.log(responses, 'orders');
      this.orders = responses.orders
      console.log(this.orders, 'orders');
      this.orders.forEach((order: any) => {

        order.bayna = 0
        order.bayKoujina = 0
        if (order.bayKoujina === undefined) {
          order.bayKoujina = 0;
        }


        if (order.status !== 'delivered' && order.status !== 'finished') {
          this.orderEnCours.push(order)

        }
        order.productList.forEach((product: any) => {

          ;

          let bayna = product.prixFinal - (product.prix || product.prixAuKg);
          console.log(bayna, 'bayna');
          order.bayna += bayna;




          console.log(order.bayna);

          let prix = product.prix || product.prixAuKg;
          console.log(prix);

          order.bayKoujina += prix;





        });



        if (order.status === 'delivered') {


          order.bayna = (order.bayna).toFixed(3);
          this.pickedOrders.push(order)
          // this.pickedOrders.push({
          //   order: {
          //     id: order._id,
          //     clientId: order.clientId,
          //     status: order.status,
          //     createdAt: order.createdAt,
          //     livreur : order.livreur,
          //     reglement : order.reglement,
          //     modePaiement : order.modePaiement,
          //     total : order.total,
          //     prixDelivery : order.prixDelivery

          //   },
          //   product: product,
          //   koujinaId: product.koujinaId,
          // });
        }

        if (order.status === 'finished' && order.koujina !== 'payer') {
          this.finishedOrders.push(order)
        }
        console.log(this.orderEnCours, 'orders en cours');
        console.log(this.pickedOrders, 'pickedOrders');
        console.log(this.finishedOrders, 'finishedOrders');
        this.pickedOrders.forEach((pickedOrder: any) => {
          // this.bayna = (pickedOrder.order.total * 0.1).toFixed(3)
        });
      });





    })

    this.platService.getPlat().subscribe((datas) => {
      console.log(datas, 'plats');

    })

    this.facturationService.getFactures().subscribe((responseFactures) => {
      console.log(responseFactures);
    
      this.factures = responseFactures.factures;
    //   const flattenedData: any[] = [];
    
    //   this.factures.forEach((facture: any) => {
    //     let koujinaPartTotal = 0;
    //     let ourPartTotal = 0;
    //     let totalTotaux = 0
    //     const productNames: string[] = [];
    //     const productQuantities: number[] = [];
    //     const productPrices: number[] = [];
    //     let total: number = 0
    // let cathegorie : any
    //     facture.products.forEach((product: any) => {
    //       koujinaPartTotal += product.prix;
    //       totalTotaux +=product.total

    //       ourPartTotal += product.prix * 0.1;
    //       productNames.push(product.productName);
    //       productQuantities.push(product.quantite);
    //       productPrices.push(product.prix);
    //       total = totalTotaux + facture.livreurPart
    //        cathegorie = product.cathegorie
    //     });
    
    //     flattenedData.push({
    //       factureNum: facture.numFacture,
    //       factureId: facture._id,
    //       orderId : facture.orderId,
    //       factureCreatedAt: facture.createdAt,
    //       factureLivreur: facture.livreurPart,
    //       factureKoujinaPart: koujinaPartTotal,
    //       factureOurPart: ourPartTotal.toFixed(3),
    //       factureDateOrder: facture.dateOrder,
    //       productNames: productNames,
    //       productQuantities: productQuantities,
    //       productPrices: productPrices,
    //       total : total,
    //       cathegorie : cathegorie
    //     });
    //   });
    
    //   console.log(flattenedData);
    //   this.factureData = flattenedData;
    });
   
    

    this.livreurService.getLivreur().subscribe((response) => {
      console.log(response, 'livreur');
      this.livreurs = response.livreurs
      this.livreurs.forEach((livreur: any) => {
        if (livreur.status === 'sending') {
          this.sendingLivreurs.push(livreur)
        }
      });
    })


  }

  actionCaisse(value: any, _id: any) {
    console.log(value, 'value', _id, 'id');
    this.orderService.getOrderById(_id).subscribe((order) => {
      this.order = order.order;
      console.log(this.order);
  
      if (value === 'payer') {
        this.orderService.updatekoujinaPaiement(_id, value).subscribe((response) => {
          console.log(response);
        });
  // same facture 
        // this.facturationService.generateInvoiceNumber().subscribe((response) => {
        //   console.log(response, 'generate in voice');
  
        //   if (this.order && this.order.productList) { // Check if order and productList are defined
        //     let totalAmount = 0;
        //     const products = this.order.productList.map((product: any) => {
        //       totalAmount += product.prix || product.prixAuKg;
              
        //       return {
        //         koujinaId: product.koujinaId,
        //         cathegorie: product.cathegorie,
        //         modalite: product.modalite,
        //         quantite: product.quantite,
        //         prix: product.prix || product.prixAuKg,
        //         productName: product.name || (product.name1er && product.name2eme),
        //         total: product.total // Ensure this is correctly calculated based on quantity and price
        //       };
        //     });
            
        //     const ourPart = totalAmount * 0.1;
        //     const koujinaPart = totalAmount; // Accumulate total price of all products
        //     const livreurPart = this.order.prixDelivery;
  
        //     const dateFacturation = Math.floor(Date.now() / 1000);
  
        //     this.facture = {
        //       numFacture: response.facture,
        //       dateFacturation: dateFacturation,
        //       orderId: this.order._id,
        //       dateOrder: this.order.createdAt,
        //       clientId: this.order.clientId,
        //       livreurId: this.order.livreur,
        //       ourPart: ourPart,
        //       koujinaPart: koujinaPart,
        //       livreurPart: livreurPart,
        //       products: products
        //     };
  
        //     console.log(this.facture, 'facture');
  
        //     this.facturationService.createFacture(this.facture).subscribe((data) => {
        //       console.log(data, 'facture');
  
        //       if (data.message === 'facture saved') {
        //         Swal.fire({
        //           icon: 'success',
        //           title: 'La facture a été enregistrée avec succès!',
        //           timer: 3000
        //         });
        //         // window.location.reload()
        //       }
        //     });
        //   }
        // });
        this.facturationService.generateInvoiceNumber().subscribe((response) => {
          console.log(response, 'generate invoice');
        
          if (this.order && this.order.productList) {
            // Group products by Koujina ID
            const productsByKoujina: { [koujinaId: string]: any[] } = {};
            this.order.productList.forEach((product: any) => {
              const koujinaId = product.koujinaId;
              if (!productsByKoujina[koujinaId]) {
                productsByKoujina[koujinaId] = [];
              }
              productsByKoujina[koujinaId].push(product);
            });
        
            // For each group of products belonging to the same Koujina, create an invoice
            Object.entries(productsByKoujina).forEach(([koujinaId, products]: [string, any[]]) => {
              let totalAmount = 0;
        
              // Calculate total amount for the products in this group
              products.forEach((product: any) => {
                totalAmount += product.prix || product.prixAuKg;
                
              });
        
              // Calculate parts and other details for the invoice
              const ourPart = totalAmount * 0.1;
              const koujinaPart = totalAmount; // Accumulate total price of all products
              const livreurPart = this.order.prixDelivery;
              const dateFacturation = Math.floor(Date.now() / 1000);
        
              // Construct the invoice object
              const invoice = {
                numFacture: response.facture, // Use the same invoice number for all invoices
                dateFacturation: dateFacturation,
                orderId: this.order._id,
                dateOrder: this.order.createdAt,
                clientId: this.order.clientId,
                livreurId: this.order.livreur,
                ourPart: ourPart,
                koujinaPart: koujinaPart,
                livreurPart: livreurPart,
                products: products
              };
        
              // Create the invoice
              this.facturationService.createFacture(invoice).subscribe((data) => {
                console.log(data, 'facture for Koujina:', koujinaId);
        
                if (data.message === 'facture saved') {
                  Swal.fire({
                    icon: 'success',
                    title: 'La facture a été enregistrée avec succès!',
                    timer: 3000
                  });
                }
              });
            });
          }
        });
        
      
        
      }
    });
  }
  

  action(value: any, _id: any) {

    console.log(value, 'value', _id, 'id');

    this.koujinas.forEach((koujina: any) => {
      this.koujianservice.getkoujinaById(koujina._id).subscribe((responsess) => {
        this.koujina = responsess.koujina

        this.koujianservice.updatekoujinaStatus(this.koujina._id, value).subscribe((data) => {
          console.log(data);

        })
      })
    });

  }

  actionLivreur(value: any, _id: any) {
    console.log(value, _id);

    this.livreurService.updateLivreurStatus(value, _id).subscribe((responses) => {
      console.log(responses, 'livreur update status');

    })
  }


  getClient(id: any) {

    console.log(id, 'id client');
    this.clientService.getclientById(id).subscribe((response) => {
      console.log(response, 'client');
      this.client = response.client
      // affincher info client avec photo dans un modal
    })

  }
  getKoujina(koujinaId: any) {
    this.koujianservice.getkoujinaById(koujinaId).subscribe((response) => {
      this.koujina = response.koujina
      console.log(this.koujina, 'koujina');
      // affincher info koujina avec photo dans un modal

    })
  }

  getOrder(id: any) {
    console.log(id);

    this.orderService.getOrderById(id).subscribe((data) => {


      this.order = data.order
      console.log(this.order, 'ordrr');

      console.log(this.order.productList);
      this.products = this.order.productList

      console.log(this.products);

      this.somme = this.products.reduce((sum: any, product: { total: any; }) => sum + product.total, 0);


    })
  }
  getLivreur(id: any) {
    console.log(id);

    this.livreurService.getLivreurById(id).subscribe((data) => {


      this.livreur = data.livreur
      console.log(this.livreur, 'livreur');





    })
  }




  viewInvoice(facture: any) {
    console.log(facture);
    
    this.invoiceService.viewInvoice(facture)
  }
  downloadInvoice(facture: any) {
    // console.log(facture);

    this.invoiceService.downloadInvoice(facture).subscribe({
      next: (pdfBlob) => {
        const blob = new Blob([pdfBlob], { type: 'application/pdf' });

        // Create a link and trigger download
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
        // Handle the error appropriately (e.g., display a message to the user)
      }
    });
  }

}
