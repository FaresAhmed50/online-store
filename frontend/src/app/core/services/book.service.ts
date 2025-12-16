import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Book {
  ISBN: string;
  Book_Title: string;
  Category: string;
  Publisher_Name: string;
  Authors: string;
  Selling_price: string;
  Book_Quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private apiUrl = `${environment.apiUrl}/books`;
  http = inject(HttpClient);

  search(query: string = '', category: string = '', author: string = ''): Observable<Book[]> {
    let params = new HttpParams();
    if (query) params = params.set('q', query);
    if (category) params = params.set('category', category);
    if (author) params = params.set('author', author);

    return this.http.get<Book[]>(`${this.apiUrl}/search`, { params });
  }

  // Admin methods could go here or separate service
  addBook(book: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/add`, book);
  }
}
