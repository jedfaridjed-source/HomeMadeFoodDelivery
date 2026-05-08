import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FacturationService {
 factureURL = 'http://localhost:3000/facture'
 facturesURL = 'http://localhost:3000/factures'
//factureURL = 'https://chfammaftour.tn:3000/facture'
// facturesURL = 'https://chfammaftour.tn:3000/factures'

facture : any = {}

  constructor(private http : HttpClient) { }




generateInvoiceNumber(){
 
  return this.http.get<{facture : any}>(`${this.facturesURL}/aa`);
}

createFacture(facture : any){
console.log(facture);


  return this.http.post<{message : any , facture : any }>(`${this.factureURL}`,facture)
}

getFactures(){
  return this.http.get<{factures : any}>(`${this.facturesURL}`)
}

getFactureById(id:any){
  console.log(id);
  
  return this.http.get<{factures : any }>(`${this.facturesURL}/${id}`)
}
}
