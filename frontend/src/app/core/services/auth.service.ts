import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  email: string;
  username: string;
  type: 'admin' | 'customer';
  firstName?: string;
  lastName?: string;
  name?: string; // Admin name
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  currentUser = signal<User | null>(null);

  constructor(private http: HttpClient, private router: Router) {
    this.loadUserFromToken();
  }

  private loadUserFromToken() {
    const token = localStorage.getItem('token');
    if (token) {
      // Decode or just assume valid/stored user? 
      // Ideally decode token or fetch /me.
      // For this simple app, we also stored user in localStorage or just rely on inputs.
      // Let's store user info in localStorage for persistence.
      const userStr = localStorage.getItem('user');
      if (userStr) {
        this.currentUser.set(JSON.parse(userStr));
      }
    }
  }

  adminLogin(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/login`, credentials).pipe(
      tap((res: any) => this.setSession(res.token, { ...res.admin, type: 'admin' }))
    );
  }

  customerLogin(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/customer/login`, credentials).pipe(
      tap((res: any) => this.setSession(res.token, { ...res.customer, type: 'customer' }))
    );
  }

  signup(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/customer/signup`, data);
  }

  updateAdminProfile(data: any): Observable<any> {
    const token = this.token;
    const headers = { Authorization: `Bearer ${token}` };
    return this.http.put(`${this.apiUrl}/admin/profile`, data, { headers }).pipe(
        tap((res: any) => this.setSession(token!, { ...res.admin, type: 'admin' }))
    );
  }

  updateCustomerProfile(data: any): Observable<any> {
    const token = this.token;
    const headers = { Authorization: `Bearer ${token}` };
    return this.http.put(`${this.apiUrl}/customer/profile`, data, { headers }).pipe(
         tap((res: any) => this.setSession(token!, { ...res.customer, type: 'customer' }))
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  private setSession(token: string, user: User) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    this.currentUser.set(user);
  }

  get token(): string | null {
    return localStorage.getItem('token');
  }
  
  get user(): User | null {
    return this.currentUser();
  }
}
