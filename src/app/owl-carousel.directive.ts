import { Directive, ElementRef, AfterViewInit, Renderer2 } from '@angular/core';
import $ from 'jquery';
import 'owl.carousel';

@Directive({
  selector: '[appOwlCarousel]'
})
export class OwlCarouselDirective implements AfterViewInit {

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngAfterViewInit(): void {
    const owlCarouselElement = $(this.el.nativeElement);

    if (owlCarouselElement.length) {
      this.renderer.setProperty(owlCarouselElement[0], 'owlCarousel', {
        items: 1,
        loop: true,
        margin: 10,
        nav: true
        // Add other options as needed
      });
    }
  }
}
