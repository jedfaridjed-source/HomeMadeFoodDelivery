import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, MaxLengthValidator, NgForm, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { PlatService } from '../services/plat.service';
import Swal from 'sweetalert2';
import { Location } from '@angular/common';

@Component({
  selector: 'app-add-plat',
  templateUrl: './add-plat.component.html',
  styleUrls: ['./add-plat.component.css']
})
export class AddPlatComponent {
plat : any = {};
plats : any = []
platForm! : FormGroup
hasError : boolean = false

selectedFile: any ;
imageUrl!: any
koujina : any = {}

isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
  const isSubmitted = form && form.submitted;
  return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
}

constructor(private fromBuilder : FormBuilder,
  private http: HttpClient,
  private platService : PlatService,
  private location : Location){
 
  this.platForm = this.fromBuilder.group({
    cathegorie  :["", Validators.required] , 
    name : ["",Validators.required],
    maxQt : ["",Validators.required],
    name1er : ["",Validators.required],
    name2eme : ["",Validators.required],
    prix : ["",Validators.maxLength(2)],
    prixAuKg : ["",Validators.maxLength(2)],
    description : ["",Validators.maxLength(200)],
    koujinaId : [""],
    ourPart : [""],
    img: ['']
  })

  
}

ngOnInit(){
  this.koujina= localStorage.getItem('koujina') || '[]'
}

addPlatFunc() {

  // console.log(this.platForm.value);
  // console.log(this.plat);
  



  if (this.hasError) {
    // console.log(this.hasError, this.platForm.value);

    Swal.fire({
      icon: 'warning',
      title: 'Tout les champs sont obligatoires',
      timer: 3000
    });
  }else if (!this.imageUrl) {
    Swal.fire({
      icon : 'error',
      title:'Image du Plat Obligatoir',
      timer : 2500
    })
    
  } else {
    this.plat = this.platForm.value;
 

    this.platService.addPlat(this.plat, this.platForm.value.img).subscribe((response) => {
      // console.log(response);
      if (response.message === 'Plat ajouter avec succée') {
        Swal.fire({
          icon: 'success',
          title: 'Plat Ajouter Avec Succèe',
          timer: 3000
        }).then(() => {
          window.location.reload();
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Erreur Dajout',
          timer: 3000
        }).then(() => {
          window.location.reload();
        });
      }
    });
  }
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
    this.platForm.patchValue({ img: this.selectedFile});
    this.platForm.updateValueAndValidity();
  }

}


}
