import { Component } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { koujinaService } from '../services/koujina.service';
import { Router } from '@angular/router';
import { SlickCarouselComponent, SlickCarouselModule } from 'ngx-slick-carousel';
import { getDistance } from 'geolib';
import Swal from 'sweetalert2';



@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
slickConfig! : SlickCarouselModule
 
 

  koujinas : any = []
  acceptedKoujinas : any = []
  client: any= {}
likesCount : any =[]
likeCount : number = 0




  constructor(private koujinaService : koujinaService,

            
            private router : Router){
              
              this.slickConfig = {
                slidesToShow: 3,
                slidesToScroll: 1,
                dots: true,
                infinite: true,
                autoplay: true,
                autoplaySpeed: 2000,
                responsive: [
                  {
                    breakpoint: 768,
                    settings: {
                      slidesToShow: 2,
                      slidesToScroll: 1
                    }
                  },
                  {
                    breakpoint: 576,
                    settings: {
                      slidesToShow: 1,
                      slidesToScroll: 1
                    }
                  }
                ]
              };      
}

ngOnInit(){
  const clientAddress = JSON.parse(localStorage.getItem('address')!);
  this.koujinaService.getkoujina().subscribe((response)=>{
    
    this.koujinas = response.koujinas
     console.log(this.koujinas);
    this.koujinas.forEach((koujina: any) => {

      
     
      if (koujina.status!=='sending') {
        let likesCount = 0; // Initialize likesCount for each koujina

        // Sum up the likes for this koujina
        koujina.likeCount.forEach((like: any) => {
          likesCount += like.liked ? 1 : 0;
        });
let orderNumber = 0
        koujina.orderNumber.forEach((nbrOrder : any)=>{
          orderNumber +=nbrOrder.nbrOrder
        })
    
        koujina.orderNumber = orderNumber
        koujina.likesCount = likesCount; 
    
        console.log('Likes count for', koujina.name, ':', likesCount);
        console.log('ordder count for', koujina.name, ':', orderNumber);
      
    
        
        
        const distance = getDistance(
          { latitude: koujina.address.lat, longitude: koujina.address.lon },
          { latitude: clientAddress.lat, longitude: clientAddress.lon }
        );
        if (distance<=10000) {
          this.acceptedKoujinas.push(koujina)
          console.log(this.acceptedKoujinas,'acceptedkooujina');
          
        }
      }
    });
  })

 
}
goToPlatsKitchen(_id:any){
  // console.log(_id);
  


    this.router.navigate([`display-plats-koujina/${_id}`])
    

}


handleHeartClick(index: number): void {
 this.client = JSON.parse(localStorage.getItem('client')!)
console.log(this.client);

if (this.client) {
  this.koujinas[index].liked = 1;
  this.koujinaService.updateLikeCount(this.koujinas[index]._id, this.koujinas[index].liked,this.client._id).subscribe(
    response => {
       if (response.message==='deja aimer') {
        Swal.fire({
          icon :'error',
          title : 'Yezzi mel 7obb',
          text : 'Vous avez deja aimer la koujina',
          timer : 2500
        })
       }
    },
    error => {
      console.error('Error:', error);
    }
  );
} else {
  Swal.fire({
    icon:'error',
    title : 'vous nêtes pas connecter',
    text : 'après votre première commande vous allez faire partie de la famille',
    timer:3500
  })
}

 


 console.log(this.koujinas[index]._id,this.koujinas[index].liked);


}

share(id :any){
  alert(id)
}
}
