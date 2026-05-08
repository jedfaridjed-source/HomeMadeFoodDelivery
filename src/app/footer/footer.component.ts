import { Component } from '@angular/core';
import { ContactService } from '../services/contact.service';
import { FormBuilder, FormGroup , NgForm} from '@angular/forms';
import { AbonneServiceService } from '../services/abonne-service.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent {
abonne : any = {}
abonneForm! : FormGroup
constructor(private contactService : ContactService,
            private abonneService :AbonneServiceService,
  private formBuilder : FormBuilder){

this.abonneForm = this.formBuilder.group({
  email :[""]
})
}

ngOnInit(){
  
}
abonnFunc(){
  // console.log(this.abonne);
this.abonneService.PostAbonne(this.abonne).subscribe((response)=>{
  // console.log(response,'response abonne');
  if (response.message==='Email saved') {
    Swal.fire({
      icon:'success',
      title:'Inscription réussie',
      text:"Vous serez informé de nos actualités par mail",
      timer:3000
    })
  }
  
})
  
}
}
