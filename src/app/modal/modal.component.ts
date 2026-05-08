import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, NgForm, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { ErrorStateMatcher } from '@angular/material/core';
import { LoginService } from '../services/login.service';
import { LivreurService } from '../services/livreur.service';
import { koujinaService } from '../services/koujina.service';


@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.css']
})
export class ModalComponent {
  user :any  = {};
loginForm! : FormGroup
hide = true
isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
  const isSubmitted = form && form.submitted;
  return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
}

  emailFormControl = new FormControl('', [Validators.required, Validators.email]);
   passwordFormControl = new FormControl('', [Validators.required, Validators.email]);
   matcher = new ErrorStateMatcher();
   
constructor(private formBuilder : FormBuilder,
  private loginService : LoginService,
  private router : Router,
  private livreurService : LivreurService,
  private koujinaService : koujinaService){
  this.loginForm = this.formBuilder.group({
    email : [""],
    pwd : [""]
  })

}
  ngOnInit(){
    $('#myModal').on('shown.bs.modal', function () {
      $('#myInput').trigger('focus')
    })
  }
  login() {

    this.loginService.login(this.user).subscribe((response) => {
       console.log(response, 'response login');
    
      if (response.message === 'Invalid email') {
        Swal.fire({
          icon: 'error',
          title: 'Erreur Email',
          timer: 2500,
        });
      } else if (response.message === 'Password Error') {
        Swal.fire({
          icon: 'error',
          title: 'Erreur Password',
          timer: 2500,
        });
      } else {
        let userId;
    
        if (response.userType === 'koujina' && response.user.status === 'sending') {
          Swal.fire({
            icon: 'warning',
            title: 'merci de patienter',
            text: 'demande en cours de traitement'
          });
        } else if (response.userType === 'livreur' && response.user.status === 'sending') {
          Swal.fire({
            icon: 'warning',
            title: 'merci de patienter',
            text: 'demande en cours de traitement'
          });
        } else if (response.userType==='client' && response.message ==='setUp you pwd') {
          Swal.fire({
            icon: 'success',
            title: 'merci de mettre a jour votre mot de passe',
            text: 'vous allez etre redirige vers votre profile'
          });
          userId = response.user.id;
          localStorage.setItem('client',JSON.stringify(response.user))
          // console.log(`Navigating to client-profile/${userId}`);
          this.router.navigate([`client-profile/${userId}`]);
        } 
        else {
          switch (response.userType) {
            case 'koujina':
              localStorage.setItem('koujina',JSON.stringify(response.user))
              userId = response.user.id;
              this.koujinaService.updatekoujinaStatus(userId,'enligne').subscribe((responseKoujina)=>{
                console.log(responseKoujina,'koujina from login modal');
                
              });
           
              this.router.navigate([`brand-profile/${userId}`]);
              break;
            case 'client':
              userId = response.user.id;
              localStorage.setItem('client',JSON.stringify(response.user))
              // console.log(`Navigating to client-profile/${userId}`);
              this.router.navigate([`client-profile/${userId}`]);
              break;
            case 'admin':
              let id = response.user.id;
              localStorage.setItem('user',JSON.stringify(response.user))
              // console.log(`Navigating to adminPage/${id}`);
              this.router.navigate([`adminPage/${id}`]);
              break;
              case 'livreur':
              let livreurId = response.user.id;
              localStorage.setItem('livreur',JSON.stringify(response.user))
              // console.log(`Navigating to adminPage/${id}`);
              this.livreurService.updateLivreurStatus('enLigne', livreurId).subscribe((reponse)=>{
                console.log(reponse);
                
              })
              this.router.navigate([`livreurPage/${livreurId}`]);
              break;
            default:
              console.error('Invalid user type');
          }
            
      
          
        }
      }
    });
    
  }
  
  
}
