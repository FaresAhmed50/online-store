import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = `${environment.apiUrl}/orders`;
  http = inject(HttpClient);

  checkout(paymentDetails: { creditCardNumber: string; expiryDate: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/checkout`, paymentDetails);
  }

  getMyOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/my-orders`);
  }

  // Admin
  getReplenishments(): Observable<any[]> {
     return this.http.get<any[]>(`${this.apiUrl}/replenishments`);
  }

  confirmReplenishment(orderId: number): Observable<any> {
      return this.http.post(`${this.apiUrl}/confirm/${orderId}`, {});
  }
}
