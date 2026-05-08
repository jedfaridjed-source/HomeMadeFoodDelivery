import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PlatService } from '../services/plat.service';
import { response } from 'express';
import { koujinaService } from '../services/koujina.service';
import { CartService } from '../services/cart.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-display-plats-koujina',
  templateUrl: './display-plats-koujina.component.html',
  styleUrls: ['./display-plats-koujina.component.css']
})
export class DisplayPlatsKoujinaComponent {
  plats: any = [];
  koujina : any
  constructor(private router : ActivatedRoute,
              private platService : PlatService,
              private koujinaService : koujinaService,
              private cartService : CartService){}

  ngOnInit(){
    let id = this.router.snapshot.params['id']
    // console.log(id);
    this.koujinaService.getkoujinaById(id).subscribe((responseKoujina)=>{
      // console.log(responseKoujina);
      this.koujina= responseKoujina.koujina
      
    })
    this.platService.getByKoujinaId(id).subscribe((response)=>{
    // console.log(response);
      this.plats = response
    })
   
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
      this.cartService.addtoCart(plat);
    }
  
  }
}
