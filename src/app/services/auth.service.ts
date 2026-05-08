// auth.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  isAuthenticated(): boolean {
    let user = localStorage.getItem('user') || localStorage.getItem('koujina')|| localStorage.getItem('client')|| localStorage.getItem('livreur');
    user = JSON.parse(user!)
    // console.log(user,'from au');
    
    
    return true;
  }

  // getUserType(): string | null {
  //   let  user = localStorage.getItem('user')  || localStorage.getItem('koujina')|| localStorage.getItem('client');
    
  //   console.log(user,'from au');
  //       return user ? JSON.parse(user).userType : null;
  // }
}
