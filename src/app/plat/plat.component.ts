import { Component } from '@angular/core';
import { PlatService } from '../services/plat.service';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-plat',
  templateUrl: './plat.component.html',
  styleUrls: ['./plat.component.css']
})
export class PlatComponent {
  plat: any = {};
  result: any;
  prix: any;
  qt: any;
  order: any = {};
  orderForm: FormGroup;
  quantite: number = 1;

  constructor(
    private platService: PlatService,
    private activatedRoute: ActivatedRoute,
    private formBuilder: FormBuilder
  ) {
    this.orderForm = this.formBuilder.group({
      mode: [""],
      prix: [""],
      quantite: [""],
      tel: [""]
    });
  }

  ngOnInit() {
    const id = this.activatedRoute.snapshot.params['id'];

    this.platService.getPlatById(id).subscribe((response) => {
      this.plat = response.plat;

      if (this.plat.cathegorie === 'ftour' || this.plat.cathegorie === 'deal') {
        this.prix = this.plat.prix;
        this.calculateTotal();
      }else{
        this.prix = this.plat.prixAuKg;
        this.calculateTotal2();
      }
    });
  }

  calculateTotal(): void {
    if (!this.order.quantite) {
      this.result = this.prix
    }else{ 
    this.quantite=this.order.quantite
    this.result = this.quantite * this.prix;
  }
  } 
   calculateTotal2(): void {
    if (!this.order.quantite) {
      this.result = this.prix
    }else{ 
    this.quantite=this.order.quantite
    this.result = this.quantite * this.prix;
  }
  }

  orderFunc() {
    alert('orderFunc works');
  }
}
