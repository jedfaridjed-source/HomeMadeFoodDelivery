import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, NgForm, Validators } from '@angular/forms';
import { NgZone } from '@angular/core';
import { Location } from '@angular/common';
import { mapService } from '../services/map-service.service';
import { koujinaService } from '../services/koujina.service';
import Swal from 'sweetalert2';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {  Router } from '@angular/router';

@Component({
  selector: 'app-add-koujina',
  templateUrl: './add-koujina.component.html',
  styleUrls: ['./add-koujina.component.css'],
  changeDetection: ChangeDetectionStrategy.Default, 
})
export class AddKoujinaComponent {

  brandForm! : FormGroup
  brand : any = {}
  imageUrl : any
  selectedFile: any ;
  adresse : any 
  koujina : any = {}
  checked = false;

  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
  constructor(private formBuilder : FormBuilder,
    private cdr: ChangeDetectorRef,
    private zone: NgZone,
    private location :Location,
    private mapService :mapService,
    private router : Router,
    private koujinaService : koujinaService){

    this.brandForm = this.formBuilder.group({
      name : ["",[Validators.required]],
      description : ["",[Validators.required]],
      tel :["",[Validators.required ,Validators.maxLength(8)]],
      email : ["",[Validators.required, Validators.email]],
      adresse : ["",[Validators.required]],
      pwd : ["",[Validators.required]],
      conditionChecked : ["",[Validators.required]],

      img :["",[Validators.required]]
    })
    this.adresse = localStorage.getItem('address');
    this.adresse = JSON.parse(this.adresse);

    window.addEventListener('storage', (event) => {
      if (event.key === 'address') {
        this.zone.run(() => {
          const newValue = event.newValue;
          if (newValue !== null) {
            this.adresse = JSON.parse(newValue);
            this.cdr.detectChanges(); // Manually trigger change detection
          }
        });
      }
    });
  }
  ngOnInit() {
  
  }

    brandFunc(){
      // console.log(this.brand);
      
      this.koujinaService.addKoujina(this.brand,this.brandForm.value.img).subscribe((response)=>{
        // console.log(response,'response add koujina');
       
        
        
        if (response.message ==='Email exists') {
         Swal.fire({
          icon : 'error',
          title : 'Email Existe',
          text : 'Accedez a votre compte ou contactez nous',
          timer : 2500
         })
        }else if (response.message ==='Welcome') {
          // Swal.fire({
          //   icon : 'success',
          //   title : 'Bienvenue dans la famille',
          //   text : 'Vous aller etre redirigé vers votre profile ou vous pouvez partager vos plats',
            
          //  }).then(()=>{
            Swal.fire({
              title : 'demande en cour de validation',
              text : 'on vous contacteras dans 48h max',
              showConfirmButton : true,
              timer : 5000
            }).then(()=>{
              window.location.reload()
            })
            
            // this.router.navigate([`brand-profile/${response.koujina.id}`]);
           
        }else{
          Swal.fire({
            icon : 'error',
            title : 'Erreur Data Base',
            text : 'Merci de nous signaler le probleme',
            timer : 2500
           })
        }
        
      })
    }
    changePos(){
      
      this.adresse = localStorage.getItem('address');
      this.adresse = JSON.parse(this.adresse);
        
    
    }
    
      onFileSelected(event: any): void {
      
    
        this.selectedFile = event.target.files[0];
        this.previewImage();
      }
      
      previewImage(): void {
        if (this.selectedFile) {
          const reader = new FileReader();
          reader.onload = (e: any) => {
            this.imageUrl = e.target.result;
          };
          reader.readAsDataURL(this.selectedFile);
          // this.imageUrl.push(this.selectedFile.name);
          this.brandForm.patchValue({ img: this.selectedFile});
          this.brandForm.updateValueAndValidity();
        }
      
      }

      redirectToGoogleMaps() {
        // Redirect to Google Maps with the user's location
        window.location.href = 'https://www.google.com/maps';
      }
}
