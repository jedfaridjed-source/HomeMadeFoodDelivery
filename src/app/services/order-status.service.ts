import { Injectable, EventEmitter } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class OrderStatusService {
  orderStatusUpdated: EventEmitter<any> = new EventEmitter<any>();

  emitOrderStatusUpdate() {
    this.orderStatusUpdated.emit();
  }
}