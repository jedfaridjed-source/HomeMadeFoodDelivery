import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { BrowserModule  } from '@angular/platform-browser';
import {MatSnackBarModule} from '@angular/material/snack-bar';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AboutComponent } from './about/about.component';
import { ContactComponent } from './contact/contact.component';
import { FooterComponent } from './footer/footer.component';
import { HeaderComponent } from './header/header.component';
import { HeroSliderComponent } from './hero-slider/hero-slider.component';
import { HomeComponent } from './home/home.component';
import { MenuComponent } from './menu/menu.component';
import {MatSelectModule} from '@angular/material/select';
import {MatTabsModule} from '@angular/material/tabs';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AddPlatComponent } from './add-plat/add-plat.component';
import {MatInputModule} from '@angular/material/input';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { PlatComponent } from './plat/plat.component';
import { CartComponent } from './cart/cart.component';
import { LivraisonFormComponent } from './livraison-form/livraison-form.component';
import { PickupFormComponent } from './pickup-form/pickup-form.component';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import { MapComponent } from './map/map.component';
import { ClientProfileComponent } from './client-profile/client-profile.component';
import { KoujinaComponent } from './koujina/koujina.component';
import { AddKoujinaComponent } from './add-koujina/add-koujina.component';
import { LoginFormComponent } from './login-form/login-form.component';
import { ModalComponent } from './modal/modal.component';
import { BrandProfileComponent } from './brand-profile/brand-profile.component';
import { DisplayPlatsKoujinaComponent } from './display-plats-koujina/display-plats-koujina.component';
import { CountdownComponent } from './countdown/countdown.component';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { ModalModule } from 'ngx-bootstrap/modal';
import {MatMenuModule} from '@angular/material/menu';
import { AdminPageComponent } from './admin-page/admin-page.component';
import { SlickCarouselModule } from 'ngx-slick-carousel';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { NgxExtendedPdfViewerServerModule } from 'ngx-extended-pdf-viewer';
import {MatCheckboxModule} from '@angular/material/checkbox';
import { LoaderComponent } from './loader/loader.component';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { LoadingInterceptor } from './loading.interceptor';
import { AddLivreurComponent } from './add-livreur/add-livreur.component';
import { LivreurPageComponent } from './livreur-page/livreur-page.component';
import { MapModalComponent } from './map-modal/map-modal.component';
import {MatCardModule} from '@angular/material/card';
import { LivreurListComponent } from './livreur-list/livreur-list.component';










@NgModule({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [
    AppComponent,
    
    AboutComponent,
    ContactComponent,
    FooterComponent,
    HeaderComponent,
    HeroSliderComponent,
    HomeComponent,
    MenuComponent,
    AddPlatComponent,
    PlatComponent,
    CartComponent,
    LivraisonFormComponent,
    PickupFormComponent,
    MapComponent,
    ClientProfileComponent,
    KoujinaComponent,
    AddKoujinaComponent,
    LoginFormComponent,
    ModalComponent,
    BrandProfileComponent,
    DisplayPlatsKoujinaComponent,
    CountdownComponent,
    AdminPageComponent,
    LoaderComponent,
    AddLivreurComponent,
    LivreurPageComponent,
    MapModalComponent,
    LivreurListComponent,
    
 

  
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatTabsModule,
    BrowserAnimationsModule,
    MatInputModule,
    HttpClientModule,
    MatButtonModule,
    MatIconModule,
    BsDropdownModule.forRoot(),
    TooltipModule.forRoot(),
    ModalModule.forRoot(),
    MatMenuModule,
    SlickCarouselModule,
    CarouselModule,
    NgxExtendedPdfViewerServerModule,
    MatCheckboxModule,
    MatSnackBarModule,
    MatCardModule,
    
   
    
    
    
  
  
 
    
     
    
    
  ],
  providers: [
    {provide: LocationStrategy, useClass: HashLocationStrategy},
    {     provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true}
    
    
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
