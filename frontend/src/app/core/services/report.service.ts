import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = `${environment.apiUrl}/reports`;
  http = inject(HttpClient);

  getSalesLastMonth(): Observable<any> {
    return this.http.get(`${this.apiUrl}/sales/last-month`);
  }

  getDailySales(date: string): Observable<any> {
    const params = new HttpParams().set('date', date);
    return this.http.get(`${this.apiUrl}/sales/daily`, { params });
  }

  getTopCustomers(): Observable<any> {
    return this.http.get(`${this.apiUrl}/top-customers`);
  }

  getTopBooks(): Observable<any> {
    return this.http.get(`${this.apiUrl}/top-books`);
  }

  getReplenishmentStats(isbn?: string): Observable<any> {
    let params = new HttpParams();
    if (isbn) params = params.set('isbn', isbn);
    return this.http.get(`${this.apiUrl}/replenishments`, { params });
  }
}
