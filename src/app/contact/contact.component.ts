import { Component } from '@angular/core';
import {FormBuilder, FormControl, FormGroup, FormGroupDirective, FormsModule, NgForm, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatCheckboxModule} from '@angular/material/checkbox';
import { validateVerticalPosition } from '@angular/cdk/overlay';
import { EmailService } from '../services/email.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})

export class ContactComponent {
  selectedOption!: string;  // Make sure this variable is defined
  disableSelect: boolean = false;  // Make sure this variable is defined
  contactForm! : FormGroup
  contact : any = {}

  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
constructor(private fomBuilder : FormBuilder,
            private emailService : EmailService){
  
  this.contactForm = this.fomBuilder.group({
raison : ["", Validators.required],
name : ["",Validators.required],
email : ["",Validators.required],
date : ["",Validators.required],

npax : ["",Validators.required],
budget : ["",Validators.required],
message : ["",Validators.required]


  })
}

  contactFunc(){
   
  //   console.log(this.contactForm.value,'value')
  //   ;
  //  console.log(this.contact);
   
 
      // console.log(this.contact,'contact');

      this.emailService.sendEmail(this.contact).subscribe(
        response => {
          // console.log('Email sent successfully', response);
          if (response.message==='Email sent') {
        Swal.fire({
          icon:'success',
          title:'Message envoyer',
          text:'delai de traitement : 24H',
          timer:3000
        }).then(()=>{
          window.location.reload();
        })
          }
        },
        error => {
          console.error('Error sending email', error);
          // Handle error (e.g., show an error message to the user)
        }
      );
    
    
  }
}
