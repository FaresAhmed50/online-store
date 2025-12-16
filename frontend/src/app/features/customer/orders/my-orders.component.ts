import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './my-orders.component.html'
})
export class MyOrdersComponent implements OnInit {
  orderService = inject(OrderService);
  orders: any[] = [];

  ngOnInit() {
    this.orderService.getMyOrders().subscribe({
      next: (data) => this.orders = data,
      error: (err) => console.error(err)
    });
  }
}
