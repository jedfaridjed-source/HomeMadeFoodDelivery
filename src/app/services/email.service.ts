import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EmailService {
  // private emailApiUrl = 'http://localhost:3000/send-email';
  private emailApiUrl = 'https://chfammaftour.tn:3000/send-email';

  constructor(private http: HttpClient) { }

  sendEmail(formData: any): Observable<any> {
    // console.log(formData,'from service');
    
    return this.http.post<{message : any , response : any}>(this.emailApiUrl, formData);
  }
}
