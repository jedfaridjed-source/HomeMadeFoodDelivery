
import { Injectable } from '@angular/core';
import { BehaviorSubject, timer } from 'rxjs';
import Swal from 'sweetalert2';
import { koujinaService } from './koujina.service';

@Injectable({
  providedIn: 'root',
})
export class CartService {

  public cartItemList : any =[]
  public productList = new BehaviorSubject<any>([]);
  public search = new BehaviorSubject<string>("");

  constructor(private koujinaService : koujinaService) { }
  
  getProducts(){
    return this.productList.asObservable();
  }

  setProduct(product : any){
    this.cartItemList.push(...product);
    this.productList.next(product);
  }

  

//   addtoCart(product: any) {
//     if ((product.cathegorie === 'surCommande' || product.cathegorie === 'kamia') &&
//     this.cartItemList.some((item: { cathegorie: string; }) => item.cathegorie === 'ftour' || item.cathegorie === 'deal') ||  (product.cathegorie === 'ftour' || product.cathegorie === 'deal') &&
//     this.cartItemList.some((item: { cathegorie: string; }) => item.cathegorie === 'surCommande' || item.cathegorie === 'kamia ')) {
//   // Display a warning to the user using Swal.fire
//   Swal.fire({
//     title: 'Invalid Category Combination',
//     text: 'It is impossible to have "surCommande" or "kamia" category with "ftour" or "feal" category in the same order.',
//     icon: 'warning',
//     showCancelButton: false,
//     confirmButtonText: 'OK',
//   });
//   return; // Exit the method without adding the product to the cart
// }

//     const productFound = this.cartItemList.find((item: { _id: any }) => item._id === product._id);
//   // console.log(productFound,'found');
  
  
//     if (productFound) {
//       // If the product exists, increase the quantity by one
//       this.cartItemList.forEach((item: { _id: any; quantite?: number }) => {
//         if (item._id === product._id) {
//           productFound.quantite = (productFound.quantite || 1) + 1;
          
//         }
//       });
//     } else {
//       // If the product doesn't exist, add it to the cart with quantity 1
//       product.quantite = (product.quantite = 0) + 1;
//       this.cartItemList.push(product);
//     }
  
//     // Update the productList
//     this.productList.next(this.cartItemList);
//     this.calculateTotals();
//     // Recalculate the total price
//     this.getTotalPrice();
  
//     // Log the updated cartItemList
//     // console.log(this.cartItemList);
//   }
addtoCart(product: any) {
 
  if ((product.cathegorie === 'surCommande' || product.cathegorie === 'kamia') &&
      this.cartItemList.some((item: any) => item.cathegorie === 'ftour' || item.cathegorie === 'deal') ||
      (product.cathegorie === 'ftour' || product.cathegorie === 'deal') &&
      this.cartItemList.some((item: any) => item.cathegorie === 'surCommande' || item.cathegorie === 'kamia')) {
    alert('Vous ne pouvez pas avoir plusieur cathegories dans la meme commande')
    
      return; 
  }

  if (product.cathegorie === 'surCommande' || product.cathegorie === 'kamia') {
      // Iterate over the cart items to check if there are any products from different koujinas
      const differentKoujina = this.cartItemList.find((item: any) => item.koujinaId !== product.koujinaId);
      if (differentKoujina) {
          // Get the koujina information of the current product
          this.koujinaService.getkoujinaById(product.koujinaId).subscribe((currentKoujina: any) => {
              console.log('current koujina' , currentKoujina);
              
              this.koujinaService.getkoujinaById(differentKoujina.koujinaId).subscribe((cartKoujina: any) => {
                console.log('cart koujina' , cartKoujina);
              
                  const distance = this.calculateDistance(currentKoujina.koujina.address.lat, currentKoujina.koujina.address.lon, cartKoujina.koujina.address.lat, cartKoujina.koujina.address.lon);
                  console.log('distance', distance);
                  
                  const threshold = 30; // Change this value as needed
                  if (distance > threshold) {
                      // Display a warning to the user using Swal.fire
                      Swal.fire({
                          title: 'Commande  Invalide',
                          text: 'Distance entre les commande depasse les 30km merci de passer chaque commande a part',
                          icon: 'warning',
                          showCancelButton: false,
                          confirmButtonText: 'OK',
                      });
                      return; // Exit the method without adding the product to the cart
                  } else {
                      // Add the product to the cart if the distance is within the threshold
                      this.addToCartInternal(product);
                  }
              });
          });
      } else {
          // If there are no products from different koujinas in the cart, add the product directly
          this.addToCartInternal(product);
      }
  } else {
      // If the product's category is not "surCommande" or "kamia", add the product directly
      this.addToCartInternal(product);
  }
}

addToCartInternal(product: any) {
  const productFound = this.cartItemList.find((item: any) => item._id === product._id);
  if (productFound) {
      // If the product exists, increase the quantity by one
      this.cartItemList.forEach((item: any) => {
          if (item._id === product._id) {
              item.quantite = (item.quantite || 1) + 1;
          }
      });
  } else {
      // If the product doesn't exist, add it to the cart with quantity 1
      product.quantite = (product.quantite || 0) + 1;
      this.cartItemList.push(product);
  }

  // Update the productList
  this.productList.next(this.cartItemList);
  this.calculateTotals();
  // Recalculate the total price
  this.getTotalPrice();

  // Log the updated cartItemList
  // console.log(this.cartItemList);
}

  

  
  getTotalPrice() : number{
    let grandTotal = 0;
    this.cartItemList.map((a:any)=>{
      grandTotal += a.total || a.total;
    })
    return grandTotal;
  }

  removeCartItem(product: any) {
    const indexToRemove = this.cartItemList.findIndex((item: any) => item._id === product._id);
  
    if (indexToRemove !== -1) {
      const removedItem = this.cartItemList[indexToRemove];
  
      // Decrease the quantity by 1
      removedItem.quantite = Math.max(0, removedItem.quantite - 1);
  
      // Adjust the total by subtracting the price
      removedItem.total = removedItem.quantite * removedItem.prixFinal;
  
      // If the quantity becomes 0, remove the item from the cart
      if (removedItem.quantite === 0) {
        this.cartItemList.splice(indexToRemove, 1);
      }
  
      // Update the productList
      this.productList.next(this.cartItemList);
  
      // Recalculate the total price
      this.getTotalPrice();
  
      // Log the updated cartItemList
      // console.log(this.cartItemList);
    }
  }
 
  addItem(product: any) {


    const indexToAdd = this.cartItemList.findIndex((item: any) => item._id === product._id);
  if (product.cathegorie==='ftour' || product.cathegorie==='deal') {
    if (indexToAdd !== -1) { // Corrected condition
      const addedItem = this.cartItemList[indexToAdd];
  
      // Decrease the quantity by 1
      addedItem.quantite = Math.max(0, addedItem.quantite + 1);
  
      // Adjust the total by subtracting the price
      addedItem.total = addedItem.quantite * addedItem.prixFinal;
  
      // If the quantity becomes 0, remove the item from the cart
      if (addedItem.quantite === 0) {
        this.cartItemList.splice(indexToAdd, 1);
      } else if (addedItem.quantite > addedItem.maxQt) {
        return alert(`Maximum quantity (${addedItem.maxQt}) exceeded for ${addedItem.productName}.`);
      }
  
      // Update the productList
      this.productList.next(this.cartItemList);
  
      // Recalculate the total price
      this.getTotalPrice();
  
      // Log the updated cartItemList
      // console.log(this.cartItemList);
    }
  }else{
    if (indexToAdd !== -1) { // Corrected condition
      const addedItem = this.cartItemList[indexToAdd];
  
      // Decrease the quantity by 1
      addedItem.quantite = Math.max(0, addedItem.quantite + 1);
  
      // Adjust the total by subtracting the price
      addedItem.total = addedItem.quantite * addedItem.prixFinal;
  
      // If the quantity becomes 0, remove the item from the cart
      if (addedItem.quantite === 0) {
        this.cartItemList.splice(indexToAdd, 1);
      } 
  
      // Update the productList
      this.productList.next(this.cartItemList);
  
      // Recalculate the total price
      this.getTotalPrice();
  
      // Log the updated cartItemList
      // console.log(this.cartItemList);
    }
  }
    
  }
  
  
  
  removeAllCart(){
    this.cartItemList = []
    this.productList.next(this.cartItemList);
  }
  calculateTotals() {
    this.cartItemList.forEach((product: any) => {
      product.total = product.quantite * (product.prixFinal);
    });
  }
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in kilometers
    return d;
}
}

