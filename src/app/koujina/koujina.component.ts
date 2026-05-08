import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { koujinaService } from '../services/koujina.service';
import { PlatService } from '../services/plat.service';


@Component({
  selector: 'app-koujina',
  templateUrl: './koujina.component.html',
  styleUrls: ['./koujina.component.css']
})
export class KoujinaComponent {
koujinas : any = []
  constructor(private router : Router,
              private koujinaService : koujinaService,
              private platService : PlatService){}

  ngOnInit(){
    this.koujinaService.getkoujina().subscribe((response)=>{
      
      this.koujinas = response.koujinas
      // console.log(this.koujinas,'response koujina');
    })
  }

  goTo(){
this.router.navigate(['/add-koujina'])
  }

  goToPlatsKitchen(_id:any){
    // console.log(_id);
    
  
  
      this.router.navigate([`display-plats-koujina/${_id}`])
      
  
  }


}
