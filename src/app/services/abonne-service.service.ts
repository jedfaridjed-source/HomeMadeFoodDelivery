import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AbonneServiceService {
  // private abonneUrl = 'http://localhost:3000/abonnees';
  private abonneUrl = 'https://chfammaftour.tn:3000/abonnees';
  constructor( private http : HttpClient ) { }

  PostAbonne(abonne :any){
    return this.http.post<{message : any , abonne : any}>(this.abonneUrl, abonne)
  }
}
