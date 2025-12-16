import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService, CartResponse } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cart.component.html'
})
export class CartComponent implements OnInit {
  cartService = inject(CartService);
  orderService = inject(OrderService);
  router = inject(Router);
  toastr = inject(ToastrService);

  cart = signal<CartResponse>({ items: [], total: 0 });
  creditCardNumber = '';
  expiryDate = '';

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    this.cartService.getCart().subscribe({
      next: (data) => this.cart.set(data),
      error: (err) => console.error(err)
    });
  }

  removeItem(isbn: string) {
    this.cartService.removeFromCart(isbn).subscribe({
      next: () => this.loadCart(),
      error: (err) => console.error(err)
    });
  }

  checkout(event: Event) {
    event.preventDefault();
    this.orderService.checkout({ creditCardNumber: this.creditCardNumber, expiryDate: this.expiryDate }).subscribe({
      next: () => {
        this.toastr.success('Order placed successfully!');
        this.router.navigate(['/my-orders']);
      },
      error: (err) => this.toastr.error('Checkout failed: ' + (err.error?.message || err.message))
    });
  }
}
