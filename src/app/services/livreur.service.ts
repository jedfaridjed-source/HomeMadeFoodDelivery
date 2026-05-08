import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LivreurService {
   livreurURL: string = "http://localhost:3000/livreur";
   livreursURL: string = "http://localhost:3000/livreurs";
  //  livreurURL: string = "https://chfammaftour.tn:3000/livreur";
  //  livreursURL: string = "https://chfammaftour.tn:3000/livreurs";
  livreur : any = {}
  constructor(private http : HttpClient) { }


addLivreur(livreur : any , img : File[]){

  console.log(livreur,'service');
  
  let formData = new FormData();
  let address = JSON.parse(localStorage.getItem("address") || "{}");

  
  formData.append("name", livreur.name);
  formData.append("lastName", livreur.lastName);
  formData.append("age", livreur.age);
  formData.append("vehicule", livreur.vehicule);
  formData.append("email", livreur.email);
  formData.append("pwd", livreur.pwd);
  formData.append("tel", livreur.tel);
  formData.append("conditionChecked", livreur.conditionChecked);

  // Append each property of the address object individually
  formData.append("address[country]", address.country || "");
  formData.append("address[country_code]", address.country_code || "");
  formData.append("address[display_name]", address.display_name || "");
  formData.append("address[lat]", address.lat || "");
  formData.append("address[lon]", address.lon || "");
  formData.append("address[postcode]", address.postcode || "");
  formData.append("address[road]", address.road || "");
  formData.append("address[state]", address.state || "");

  for (let i = 0; i < img.length; i++) {
    
    formData.append('img',img[i])
  }

  console.log(img,'images');
  
  return this.http.post<{livreur  : any , message : '' , success : boolean}>(`${this.livreurURL}`,formData)
}

getLivreurById(id:any){
  // console.log(id,' here id from services');
  let url = this.livreurURL + "/" + id;

  return this.http.get<{ livreur: any }>(url);

}

getLivreur(){
  return this.http.get<{livreurs : any}>(`${this.livreursURL}`)
}

updateLivreur(livreur: any ){
   console.log(livreur,'livreur from service');

 

    return this.http.put<{livreur : any , message : any}>(this.livreurURL,livreur )
  }

//   addRating(livreurId: any,rating : any){
// console.log(livreurId);
// console.log(rating);
// const url = `${this.livreurURL}/${livreurId}/rating`
// return  this.http.put(url,  rating )
//   }

addRating(livreurId: any, rating: any) {
  console.log(livreurId);
  console.log(rating);
  // Convert rating to a number
  const ratingNumber = parseInt(rating.rating);
  const ratingData = { rating: ratingNumber, client: rating.client };
  const url = `${this.livreurURL}/rating/${livreurId}`;
  return this.http.put<{message : any , success : boolean , result : any}>(url, ratingData);
}


  updateLivreurStatus(value:any,_id : any){
     console.log(value,_id,'service');
    const url = `${this.livreurURL}/updateLivreurStatus/${_id}`;
    return this.http.put<{message : any}>(url, { status :  value , livreurId:_id });
    
  }

}

