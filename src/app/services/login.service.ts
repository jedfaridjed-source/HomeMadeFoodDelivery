import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
 loginUrl = 'http://localhost:3000/login'
// loginUrl = 'https://chfammaftour.tn:3000/login'
  constructor(private http : HttpClient) { }

  login(user : any){
    // console.log(user);
    
    return this.http.post<{message : any , user : any, userType : any}>(this.loginUrl,user)
  }
}
