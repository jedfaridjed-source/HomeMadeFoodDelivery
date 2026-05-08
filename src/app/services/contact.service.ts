import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ContactService {
// contactUrl = 'http://localhost:3000/clients'
contactUrl = 'https://chfammaftour.tn:3000/clients'
  constructor(private http : HttpClient) { }

postAbonne(abonne : any){
// console.log(abonne);

  return this.http.post<{ message: string, client: any }>(`${this.contactUrl}`,abonne)
}

}
