import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class InvoiceService {
  constructor(private http: HttpClient) {}


  viewInvoice(invoice: any) {
 return   this.http.post('http://localhost:3000/generate-pdf', invoice, { responseType: 'arraybuffer' })
      .subscribe((pdfBlob) => {
        const blob = new Blob([pdfBlob], { type: 'application/pdf' });
        const viewerUrl = URL.createObjectURL(blob);

        // Open the PDF in a new tab or window
        window.open(viewerUrl, '_blank');
      });
  }


  // downloadInvoice(invoice: any) {

  //   console.log(invoice);
    
  //   return this.http.post('http://localhost:3000/generate-pdf', invoice, { responseType: 'arraybuffer' })
  //     .subscribe((pdfBlob) => {
  //       const blob = new Blob([pdfBlob], { type: 'application/pdf' });
  
  //       // Create a link and trigger download
  //       const link = document.createElement('a');
  //       link.href = URL.createObjectURL(blob);
  //       link.download = 'invoice.pdf';
  //       document.body.appendChild(link);
  //       link.click();
  //       document.body.removeChild(link);
  //     });
  // }
  
  // downloadInvoice(invoice: any) {
  //   return this.http.post('http://localhost:3000/generate-pdf', invoice, { responseType: 'arraybuffer' })
  //     .subscribe(
  //       (pdfBlob) => {
  //         const blob = new Blob([pdfBlob], { type: 'application/pdf' });
  
  //         // Create a link and trigger download
  //         const link = document.createElement('a');
  //         link.href = URL.createObjectURL(blob);
  //         link.download = 'invoice.pdf';
  //         document.body.appendChild(link);
  //         link.click();
  //         document.body.removeChild(link);
  //       },
  //       (error) => {
  //         console.error('Error downloading PDF:', error);
  //         // Handle the error appropriately (e.g., display a message to the user)
  //       }
  //     );
  // }
  
  downloadInvoice(facture: any): Observable<any> {
    // Your logic here, return the observable
    return this.http.post('https://chfammaftour.tn:3000/generate-pdf', facture, { responseType: 'arraybuffer' });
  }
}
