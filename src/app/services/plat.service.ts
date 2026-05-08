import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PlatService {
   platURL: string = "http://localhost:3000/plat";
   platsURL: string = "http://localhost:3000/plats";
  //platURL: string = "https://chfammaftour.tn:3000/plat";
  //platsURL: string = "https://chfammaftour.tn:3000/plats";
  plat : any = {}
  koujina : any ={}
  
  constructor( private http : HttpClient) { }

  updatePlatQuantity(productId: string, newQuantity: number): Observable<any> {
    // console.log(productId , newQuantity);
    
    const url = `${this.platURL}/updatePlatQuantity/${productId}`;
    return this.http.put(url, { newQuantity });
  }
  
  addPlat(platObj  :any , img : File){
    // console.log(platObj,'plat obj from service');
    this.koujina = localStorage.getItem('koujina')
    this.koujina = JSON.parse(this.koujina)
    
let formData = new FormData();

formData.append("cathegorie",platObj.cathegorie)
formData.append("name",platObj.name)
formData.append("maxQt",platObj.maxQt)
formData.append("name1er",platObj.name1er)
formData.append("name2eme",platObj.name2eme)
formData.append("prix",platObj.prix)
formData.append("prixAuKg",platObj.prixAuKg)
formData.append("description",platObj.description)
formData.append("koujinaId",this.koujina._id)
formData.append("ourPart", String((platObj.prix || platObj.prixAuKg) * 0.1));

formData.append("img",img)

    return this.http.post<{ message: string, plat: any }>(`${this.platURL}`,formData)
  }

getPlat(){
  return this.http.get<{plats : any}>(this.platsURL)
}
getPlatById(id:any){
 
  let url = this.platURL + "/" + id;

  return this.http.get<{ plat: any }>(url);

}
goToPlatsKitchen(_id : any){
  // console.log(_id);
  return this.http.post<{ plats: any }>(`${this.platsURL}/koujina`,_id);
  
}
getByKoujinaId(koujinaId: any) {
  // console.log(koujinaId, 'from service');
  return this.http.get<{ plats: any }>(`${this.platsURL}/koujinaId/${koujinaId}`);
}

deletePlat(id : any){
  // console.log(id,'id plat from service');
  
  return this.http.delete<{message : any }>(`${this.platURL}/${id}`)
}

}
