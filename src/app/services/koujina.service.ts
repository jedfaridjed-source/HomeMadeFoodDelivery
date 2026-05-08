import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class koujinaService {
    koujinaURL: string = "http://localhost:3000/koujina";
   koujinasURL: string = "http://localhost:3000/koujinas";
  // koujinaURL: string = "https://chfammaftour.tn:3000/koujina";
  //koujinasURL: string = "https://chfammaftour.tn:3000/koujinas";
  koujina : any = {}
  
  constructor( private http : HttpClient) { }

  addKoujina(koujinaObj: any, img: File) {
    console.log(koujinaObj, 'koujina obj from service');
  
    let formData = new FormData();
    let address = JSON.parse(localStorage.getItem("address") || "{}");
    console.log(address, 'address from services ');
  
    formData.append("name", koujinaObj.name);
    formData.append("description", koujinaObj.description);
    formData.append("email", koujinaObj.email);
    formData.append("pwd", koujinaObj.pwd);
    formData.append("tel", koujinaObj.tel);
    formData.append("conditionChecked", koujinaObj.conditionChecked);
  
    // Append each property of the address object individually
    formData.append("address[country]", address.country || "");
    formData.append("address[country_code]", address.country_code || "");
    formData.append("address[display_name]", address.display_name || "");
    formData.append("address[lat]", address.lat || "");
    formData.append("address[lon]", address.lon || "");
    formData.append("address[postcode]", address.postcode || "");
    formData.append("address[road]", address.road || "");
    formData.append("address[state]", address.state || "");
  
    formData.append("img", img);
  
    return this.http.post<{ message: string, koujina: any }>(`${this.koujinaURL}`, formData);
  }
  
  login(koujina:any) {
    return this.http.post<{success:any, koujina:any,message:string}>(`${this.koujinaURL}/login`, koujina);
  }

getkoujina(){
  return this.http.get<{koujinas : any}>(this.koujinasURL)
}
getkoujinaById(id:any){
  // console.log(id,' here id from services');
  let url = this.koujinaURL + "/" + id;

  return this.http.get<{ koujina: any }>(url);

}
updatekoujinaStatus(id:any,value: any){
   console.log(value,id,'from service');
  const url = `${this.koujinaURL}/updateKoujinaStatus/${id}`;
  return this.http.put<{message : any}>(url, { status :  value});
  
}
updateKoujina(koujina: any , img : any ){
  // console.log(koujina,'koujina from service');
  // console.log(img,'img from service');

   let formData = new FormData();
 ;

 formData.append("tel", koujina.tel);
 formData.append("id", koujina._id);
 formData.append("pwd", koujina.pwd);
   formData.append("img", img);

    return this.http.put<{koujina : any , message : any}>(this.koujinaURL ,formData )
  }


  updateLikeCount(koujinaId: string, liked : any , client : any): Observable<any> {
    
      console.log(koujinaId);
      console.log(liked);
      // Convert rating to a number
      
      const ratingData = { liked: liked, client: client };
      const url = `${this.koujinaURL}/rating/${koujinaId}`;
      console.log(ratingData);
      
      return this.http.put(url, ratingData);
    }
     updateorderCount(orderData:any ,orderNumber :any =  {}): Observable<any> {
    
      console.log(orderData,'order data service');
      console.log(orderNumber);
     let koujinaId = orderData
      
      const url = `${this.koujinaURL}/orderCount/${koujinaId}`;
      console.log(orderData);
      console.log(orderNumber);
      
      
      return this.http.put(url, orderNumber);
    }
  }

