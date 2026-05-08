
import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
// import  $ from 'jquery';
import 'owl.carousel';
import { PlatService } from '../services/plat.service';
import { ActivatedRoute, ActivatedRouteSnapshot, Router } from '@angular/router';
import { CartService } from '../services/cart.service';
import Swal from 'sweetalert2';


declare var $: any; // Declare jQuery
@Component({
  selector: 'app-hero-slider',
  templateUrl: './hero-slider.component.html',
  styleUrls: ['./hero-slider.component.css']
})
export class HeroSliderComponent  {
  @ViewChild('owlCarousel') owlCarousel!: ElementRef ;
  private initialized: boolean = false;
  plats : any = []
  deal : any = []
  plat  :any = {}
  
  dealOfTheDay : boolean = false



  constructor(private platService : PlatService,
    private route : ActivatedRoute,
    private router : Router,
    private cartService : CartService){}


ngOnInit(){
  
  this.platService.getPlat().subscribe((data)=>{
this.plats = data.plats
console.log(this.plats);

this.plats.forEach((plat:any) => {
  
  let date = new Date() 
                       // && plat.createdAt <= date
  if (plat.cathegorie ==='deal' ) {
    this.deal.push(plat)
    console.log(this.deal);
    

     console.log(this.deal,'deal');
    this.dealOfTheDay =true
  }

    if (plat.maxQt===0 || plat.createdAt>date) {
      this.platService.deletePlat(plat._id).subscribe((response)=> {
         console.log(response);
        
      })
     
    }



});
  })





}

// ngAfterViewInit(): void {
//   setTimeout(() => {
//     if (this.owlCarousel) {
//       $(this.owlCarousel.nativeElement).owlCarousel({
//         items: 1,
//          loop: true,
//         margin: 10,
//          autoplay: true,
//         autoplayTimeout: 5000,
//         nav: false,
//         center : true,
//       });
   
//     }
//   }, 1000);
// }






videoContainerHeight(): number {
  // You can adjust this calculation based on your layout
  return window.innerHeight / 2; // Set to half of the window height, adjust as needed
}

// Method to calculate the dynamic width of the video container
videoContainerWidth(): number {
  // You can adjust this calculation based on your layout
  return window.innerWidth / 2; // Set to half of the window width, adjust as needed
}

order(plat: any){
  if (plat.quantite>plat.maxQt) {
    Swal.fire({
      icon:'error',
      title : 'quantité demander est élevé',
      text : 'quantité demander est superieur au stock',
      timer : 2500
    })
  } else{
    Swal.fire({
      title: 'Plat Ajouter',
      timer : 600
    }).then(()=>{
      this.cartService.addtoCart(plat);
    })
    
  }

}

}

