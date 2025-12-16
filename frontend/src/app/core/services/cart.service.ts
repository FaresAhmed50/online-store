import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CartItem {
  ISBN: string;
  Book_Title: string;
  Selling_price: string;
  Item_Book_Quantity: number;
  Line_Total: string;
}

export interface CartResponse {
  items: CartItem[];
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = `${environment.apiUrl}/cart`;
  http = inject(HttpClient);

  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(this.apiUrl);
  }

  addToCart(isbn: string, quantity: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/add`, { isbn, quantity });
  }

  removeFromCart(isbn: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/remove/${isbn}`);
  }
}
