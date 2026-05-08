import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from 'src/app/services/cart.service';
import Swal from 'sweetalert2';
import { LivreurService } from '../services/livreur.service';
import { koujinaService } from '../services/koujina.service';


@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  id: any
  koujina: any = {}
  user: any = {}
  client: any = {}
  userConnected: boolean = false


  public totalItem: number = 0;
  public searchTerm !: string;
  livreur: any;
  constructor(private cartService: CartService,
    private router: Router,
    private livreurService : LivreurService,
    private koujinaService : koujinaService) { }

  ngOnInit(): void {
    this.cartService.getProducts()
      .subscribe(res => {
        this.totalItem = res.length;
      })

    $('#myDropdown').on('show.bs.dropdown', function () {
    })

    this.user = localStorage.getItem('koujina') || localStorage.getItem('client')
      || localStorage.getItem('admin') || localStorage.getItem('user')|| localStorage.getItem('livreur');

    this.user = JSON.parse(this.user)
    // console.log(this.user, 'hezader');
    if (this.user.loggedIn = true) {
      this.userConnected = true;
      console.log(this.user);

    }
  }
  search(event: any) {
    this.searchTerm = (event.target as HTMLInputElement).value;
    // console.log(this.searchTerm);
    this.cartService.search.next(this.searchTerm);
  }
  login() {
    alert('login works')
  }
  logout() {




    console.log(this.user);
    
    
        if (localStorage.getItem('livreur')) {
          this.livreurService.updateLivreurStatus('horsLigne', this.user.id).subscribe((reponse) => {
            console.log(reponse);
            if (reponse.message === 'livreur Status updated successfully') {
              localStorage.removeItem('livreur')
            } else {
              console.log(reponse.message);
    
            }
    
    
          })
        } else if (localStorage.getItem('koujina')) {
          this.koujinaService.updatekoujinaStatus(this.user._id, 'horsLigne').subscribe((responseKoujina) => {
            if (responseKoujina.message === 'Koujina Status updated successfully') {
              localStorage.removeItem('koujina')
            } else {
              console.log(responseKoujina.message);
    
            }
          })
        } else {
          localStorage.removeItem('client')
          localStorage.removeItem('admin')
          localStorage.removeItem('user')
        }
    
        localStorage.removeItem('client')
        localStorage.removeItem('admin')
        localStorage.removeItem('user')
         this.router.navigate(['/home'])
      }
  profile() {
    let user = JSON.parse(localStorage.getItem('user')!)
    let koujina = JSON.parse(localStorage.getItem('koujina')!)
    let client = JSON.parse(localStorage.getItem("client")!)
    let livreur = JSON.parse(localStorage.getItem("livreur")!)

    // console.log(user);

    if (user) {
      this.router.navigate([`adminPage/${user.id}`]);
    } else if (koujina) {
      let koujinaId = koujina._id;
      this.router.navigate([`brand-profile/${koujinaId}`]);
    } else if (client) {
      let clientId = client._id;
      this.router.navigate([`client-profile/${clientId}`]);
    }else if (livreur) {
      let livreurId = livreur.id;
      this.router.navigate([`livreurPage/${livreurId}`]);
    } else {
      Swal.fire({
        icon: 'error',
        title: 'ooOOps',
        text: 'Vous n\'êtes pas connecté',
        timer: 2500
      });
     
    }
  }


}
