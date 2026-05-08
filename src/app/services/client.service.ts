import { Injectable } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
   clientURL: string = "http://localhost:3000/client";
   clientsURL: string = "http://localhost:3000/clients";
    // clientURL: string = "https://chfammaftour.tn:3000/client";
   //clientsURL: string = "https://chfammaftour.tn:3000/clients";
  client : any = {}
  constructor(private http : HttpClient) { }


  signup(clientObj  :any ){
    console.log(clientObj,'client obj from service');
  

    return this.http.post<{ message: string, client: any }>(`${this.clientURL}`,clientObj)
  }

getclient(){
  return this.http.get<{clients : any}>(this.clientsURL)
}
getclientById(id:any){
  console.log(id,' here id from services');
  
  let url = this.clientURL + "/" + id;

  return this.http.post<{ client: any,message:any }>(`${url}`,id)

}

updateClient(client: any ){
console.log(client,'client from service');

  return this.http.put<{client : any , message : any}>(this.clientURL, client)
}


}
