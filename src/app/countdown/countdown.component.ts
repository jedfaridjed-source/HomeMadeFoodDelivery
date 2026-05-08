import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subscription, timer } from 'rxjs';

@Component({
  selector: 'app-countdown',
  template: '{{ countdown | async }}'
})
export class CountdownComponent implements OnInit, OnDestroy {
  private subscription!: Subscription;
  countdown!: Observable<string>;

  ngOnInit() {
    const endDate = new Date();
    endDate.setMinutes(endDate.getMinutes() + 25);

    this.subscription = timer(0, 1000).subscribe(() => {
      const now = new Date().getTime();
      const distance = endDate.getTime() - now;
      if (distance < 0) {
        this.countdown = new Observable<string>(observer => {
          observer.next('Expired');
          observer.complete();
        });
      } else {
        const minutes = Math.floor(distance / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        this.countdown = new Observable<string>(observer => {
          observer.next(`${minutes}m ${seconds}s`);
          if (distance <= 0) {
            observer.complete();
          }
        });
      }
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
