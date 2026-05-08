import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
 orderURL = 'http://localhost:3000/order'
 ordersURL = 'http://localhost:3000/orders'
// annulerOrdersURL = 'http://localhost:3000/annulerOrders'
// orderURL = 'https://chfammaftour.tn:3000/order'
// ordersURL = 'https://chfammaftour.tn:3000/orders'
annulerOrdersURL = 'https://chfammaftour.tn:3000/annulerOrders'
order : any = {}

  constructor(private http : HttpClient) { }


addOrder(orderData: any): Observable<any> {
  console.log(orderData,'order data');
  
  return this.http.post<{ message: string, order: any }>(this.orderURL, orderData);
}
getorders(){

  return this.http.get<{ orders: any }>(this.ordersURL);
}

updateReglement(orderId : any , reglement :any): Observable<any>{
  const body = {reglement , orderId}

  console.log(body);
  
return this.http.post<{order : {}, message : string}>(`${this.orderURL}/bb`,body)
}
updatePaiment(orderId : any , modePaiement :any): Observable<any>{
  const body = {modePaiement , orderId}

  console.log(body);
  
return this.http.post<{order : {}, message : string}>(`${this.orderURL}/cc`,body)
}
updatekoujinaPaiement(orderId : any , koujina :string): Observable<any>{
  const body = {koujina , orderId}

  console.log(body);
  
return this.http.post<{order : {}, message : string}>(`${this.orderURL}/dd`,body)
}

updateOrder(productId: string, status: string): Observable<any> {
  console.log(productId,status);
  
  const body = { productId, status };
  return this.http.post<{order:{}, message: string}>(`${this.orderURL}/aa`, body);
}
updateOrderlivreur(livreurId : any, orderId : any){
  console.log(livreurId,'livreur id ');
  console.log(orderId,'servce');
  
  const body = { livreurId, orderId };
  return this.http.post<{order:{}, message: string}>(`${this.orderURL}/livreur`,body);
}


getOrdersByClientId(_id : any){
  console.log(_id);
  
  let url = `${this.ordersURL}/${_id}`;
  return this.http.get<{ orders: any }>(url);
}
getOrdersByLivreurId(_id : any){
  console.log(_id);
  
  let url = `${this.ordersURL}/livreur/${_id}`;
  return this.http.get<{ orders: any, _id: any }>(url);
}
getOrdersByKoujinaId(_id : any){
  // let url = this.ordersURL + "/" + _id;
  return this.http.get<{
    filter(arg0: (order: any) => any): unknown; orders: any}>(`${this.ordersURL}`)
}

getOrderById(id:any){
  // console.log(id);
    let url = this.orderURL + "/order/" + id;
  
    return this.http.get<{ order: any }>(url);
  
  
}
getOrderByLivreurId(livreurId : any){
  console.log(livreurId,'fromService');
  
  let url = this.ordersURL + "/livreurId/"+livreurId ;
  return this.http.get<{ orders: any }>(url);
}

deleteOrder(id : any){
  // console.log(id,'order from service');
  let url = `${this.ordersURL}/${id}`;
  
  return this.http.delete<{message : any}>(url)
}
changeOrder(orderDatas: any){
  // console.log(orderDatas,'from service ');
  // console.log(this.annulerOrdersURL);
  
  return this.http.post<{ message: string}>(this.annulerOrdersURL, orderDatas);
}


}
