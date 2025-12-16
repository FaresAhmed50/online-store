import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookService, Book } from '../../../core/services/book.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './book-list.component.html'
})
export class BookListComponent implements OnInit {
  bookService = inject(BookService);
  cartService = inject(CartService);
  authService = inject(AuthService);
  toastr = inject(ToastrService);
  router = inject(Router);

  books = signal<Book[]>([]);
  searchQuery = '';
  selectedCategory = '';

  ngOnInit() {
    this.loadBooks();
  }

  loadBooks() {
    this.bookService.search(this.searchQuery, this.selectedCategory).subscribe({
      next: (data) => this.books.set(data),
      error: (err) => console.error(err)
    });
  }

  addToCart(book: Book) {
    if (!this.authService.currentUser()) {
      this.toastr.error('Please login to shop!');
      this.router.navigate(['/login']);
      return;
    }

    if (this.authService.currentUser()?.type === 'admin') {
      this.toastr.error('Admins cannot shop!');
      return;
    }

    this.cartService.addToCart(book.ISBN, 1).subscribe({
      next: () => this.toastr.success('Added to cart!'),
      error: (err) => this.toastr.error('Failed to add: ' + err.message)
    });
  }
}
