import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { AddPlatComponent } from './add-plat/add-plat.component';
import { PlatComponent } from './plat/plat.component';
import { CartComponent } from './cart/cart.component';
import { LivraisonFormComponent } from './livraison-form/livraison-form.component';
import { PickupFormComponent } from './pickup-form/pickup-form.component';
import { ClientProfileComponent } from './client-profile/client-profile.component';
import { KoujinaComponent } from './koujina/koujina.component';
import { AddKoujinaComponent } from './add-koujina/add-koujina.component';
import { MapComponent } from './map/map.component';
import { BrandProfileComponent } from './brand-profile/brand-profile.component';
import { DisplayPlatsKoujinaComponent } from './display-plats-koujina/display-plats-koujina.component';
import { AdminPageComponent } from './admin-page/admin-page.component';
import { AuthGuard } from './services/auth.guard';
import { ContactComponent } from './contact/contact.component';
import { AboutComponent } from './about/about.component';
import { MenuComponent } from './menu/menu.component';
import { AddLivreurComponent } from './add-livreur/add-livreur.component';
import { LivreurPageComponent } from './livreur-page/livreur-page.component';

const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  {
    path:'add-plat' , component:AddPlatComponent
  } ,{
    path : 'adminPage/:id', component : AdminPageComponent ,  canActivate: [AuthGuard] , data: { userType: 'admin' } 
  },{
    path : 'livreurPage/:id', component : LivreurPageComponent ,  canActivate: [AuthGuard] , data: { userType: 'livreur' } 
  },
 

  {
    path:'plat/:id' , component:PlatComponent
  },  {
    path:'display-plats-koujina/:id' , component:DisplayPlatsKoujinaComponent
  },
  {
    path:'cart' , component : CartComponent
  },
  {
    path : 'livraison-form' , component : LivraisonFormComponent
  }, {
    path :'pickup-form', component:PickupFormComponent 
  },{
    path : 'koujina' , component : KoujinaComponent
  },{
    path : 'add-koujina', component  :AddKoujinaComponent
  },{
    path : 'add-livreur', component  :AddLivreurComponent
  },
  {
    path:'contact'  , component: ContactComponent
  },
  {
    path : 'about' , component : AboutComponent
  },

  {
    path: 'menu' , component : MenuComponent
  },

   {
    path :'client-profile', component:ClientProfileComponent,  canActivate: [AuthGuard] , data: { userType: 'client' } 
    
  }, {
    path :'client-profile/:id', component:ClientProfileComponent,  canActivate: [AuthGuard] , data: { userType: 'client' } 
    
  },
  {path : 'brand-profile/:id', component : BrandProfileComponent ,  canActivate: [AuthGuard] , data: { userType: 'brand' } 
},
  {
    path : 'map' , component :MapComponent
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true, initialNavigation: 'enabledBlocking' })],
  exports: [RouterModule]
})
export class AppRoutingModule { 
 
}
