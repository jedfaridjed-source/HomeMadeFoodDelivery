import { ChangeDetectorRef, Component, NgZone } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, NgForm, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LivreurService } from '../services/livreur.service';
import Swal from 'sweetalert2';
import { Observable } from 'rxjs';
import { FileUploadService } from '../services/file-upload.service';
import { HttpEventType, HttpResponse } from '@angular/common/http';

@Component({
  selector: 'app-add-livreur',
  templateUrl: './add-livreur.component.html',
  styleUrls: ['./add-livreur.component.css']
})
export class AddLivreurComponent {
  livreurForm : FormGroup
  livreur : any = {}
  imageUrl : any
  selectedFile: any ;
  adresse : any 

    
  selectedFiles?: FileList;
  selectedFileNames: string[] = [];

  progressInfos: any[] = [];
  message: string[] = [];

  previews: string[] = [];
  imageInfos?: Observable<any>;
  imagePreview: any
  checked = false;

  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
  constructor(private formBuilder : FormBuilder,
    private cdr: ChangeDetectorRef,
    private zone: NgZone,
    private uploadService : FileUploadService,
   
   
    private router : Router,
    private livreurService : LivreurService){

    this.livreurForm = this.formBuilder.group({
      name : ["",[Validators.required]],
      lastName : ["",[Validators.required]],
      age : ["",[Validators.required]],
      vehicule : ["",[Validators.required]],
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

    livreurFunc(){
    
    
      
      this.livreurService.addLivreur(this.livreur,this.livreurForm.value.img).subscribe((response : any)=>{
         console.log(response,'response livreur');
       
        
        
        if (response.message ==='Email exists') {
         Swal.fire({
          icon : 'error',
          title : 'Email Existe',
          text : 'Accedez a votre compte ou contactez nous',
          timer : 2500
         })
        }else if (response.message ==='Welcome') {
     
            Swal.fire({
              title : 'demande en cour de validation',
              text : 'on vous contacteras dans 48h max',
              showConfirmButton : true,
              timer : 5000
            }).then(()=>{
              window.location.reload()
            })
            
           
           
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

    

    // selectFiles(event: any): void {
    //   this.message = [];
    //   this.progressInfos = [];
    //   this.selectedFileNames = [];
    //   this.selectedFiles = event.target.files;
  
    //   this.previews = [];
    //   if (this.selectedFiles && this.selectedFiles[0]) {
    //     const numberOfFiles = this.selectedFiles.length;
    //     for (let i = 0; i < numberOfFiles; i++) {
    //       const reader = new FileReader();
  
    //       reader.onload = (e: any) => {
    //         // console.log(e.target.result);
    //         this.previews.push(e.target.result);
    //       };
  
    //       reader.readAsDataURL(this.selectedFiles[i]);
  
    //       this.selectedFileNames.push(this.selectedFiles[i].name);
    //     }
    //   }
    // }
    selectFiles(event: any) {

      this.selectedFileNames = [];
      this.selectedFiles = event.target.files;
  
      this.previews = [];
      
      if (this.selectedFiles && this.selectedFiles[0]) {
        const numberOfFiles = this.selectedFiles.length;
  
        for (let i = 0; i < numberOfFiles; i++) {
          const reader = new FileReader();
  
          reader.onload = (e: any) => {
            // console.log(e.target.result);
            this.previews.push(e.target.result)
 
  
             
          };
  
  
          reader.readAsDataURL(this.selectedFiles[i]);
  
          this.selectedFileNames.push(this.selectedFiles[i].name);
          this.livreurForm.patchValue({ img: this.selectedFiles});
          this.livreurForm.updateValueAndValidity();
        }
      }
    }
  
    upload(idx: number, file: File): void {
      this.progressInfos[idx] = { value: 0, fileName: file.name };
  
      if (file) {
        this.uploadService.upload(file).subscribe(
          (event: any) => {
            if (event.type === HttpEventType.UploadProgress) {
              this.progressInfos[idx].value = Math.round(
                (100 * event.loaded) / event.total
              );
            } else if (event instanceof HttpResponse) {
              const msg = 'Uploaded the file successfully: ' + file.name;
              this.message.push(msg);
              this.imageInfos = this.uploadService.getFiles();
            }
          },
          (err: any) => {
            this.progressInfos[idx].value = 0;
            const msg = 'Could not upload the file: ' + file.name;
            this.message.push(msg);
          }
        );
      }
    }
  
    uploadFiles(): void {
      this.message = [];
  
      if (this.selectedFiles) {
        for (let i = 0; i < this.selectedFiles.length; i++) {
          this.upload(i, this.selectedFiles[i]);
        }
      }
    }
    onImageSelected(event: Event) {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (file) {
        this.livreurForm.patchValue({ img: file });
        this.livreurForm.updateValueAndValidity();
        const reader = new FileReader();
        reader.onload = () => {
          this.imagePreview = reader.result as string;
        };
        reader.readAsDataURL(file);
      }
    }


      // onFileSelected(event: any): void {
      
    
      //   this.selectedFile = event.target.files[0];
      //   this.previewImage();
      // }
      
      // previewImage(): void {
      //   if (this.selectedFile) {
      //     const reader = new FileReader();
      //     reader.onload = (e: any) => {
      //       this.imageUrl = e.target.result;
      //     };
      //     reader.readAsDataURL(this.selectedFile);
      //     // this.imageUrl.push(this.selectedFile.name);
      //     this.livreurForm.patchValue({ img: this.selectedFile});
      //     this.livreurForm.updateValueAndValidity();
      //   }
      
      // }
}
