

import { Component, OnInit } from '@angular/core';
import { LivreurService } from '../services/livreur.service';

@Component({
  selector: 'app-livreur-list',
  templateUrl: './livreur-list.component.html',
  styleUrls: ['./livreur-list.component.css']
})
export class LivreurListComponent implements OnInit {

  livreurList: any = [];
  filteredLivreurList: any[] = [];
  currentFilter: string = 'all'; // Possible values: 'all', 'online', 'offline', 'inDelivery'

  constructor(private livreurService: LivreurService) { }

  ngOnInit(): void {
    this.getAllLivreur();
  }

  getAllLivreur() {
    this.livreurService.getLivreur().subscribe((data) => {
      this.livreurList = data.livreurs; 
      this.filteredLivreurList = this.livreurList; 
      console.log(this.filteredLivreurList);
      
    });
  }

  filterLivreur(status: string) {
    this.currentFilter = status;
    switch (status) {
      case 'online':
        this.filteredLivreurList = this.livreurList.filter((livreur: { status: string; }) => livreur.status === 'enLigne');
        break;
      case 'offline':
        this.filteredLivreurList = this.livreurList.filter((livreur: { status: string; }) => livreur.status === 'horsLigne');
        break;
      case 'inDelivery':
        this.filteredLivreurList = this.livreurList.filter((livreur: { status: string; }) => livreur.status === 'livraison');
        break;
      default:
        this.filteredLivreurList = this.livreurList;
        break;
    }
  }

}
