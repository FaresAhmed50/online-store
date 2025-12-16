import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BookService } from '../../../core/services/book.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-book',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-book.component.html'
})
export class AddBookComponent {
  bookService = inject(BookService);
  router = inject(Router);
  toastr = inject(ToastrService);

  book = {
    isbn: '',
    title: '',
    category: 'Science',
    publisherId: 1,
    year: 2024,
    price: 0,
    threshold: 5,
    quantity: 10
  };
  authorsStr = '';

  onSubmit(event: Event) {
    event.preventDefault();
    const authors = this.authorsStr.split(',').map(s => s.trim()).filter(s => s);
    const payload = { ...this.book, authors };

    this.bookService.addBook(payload).subscribe({
        next: () => {
            this.toastr.success('Book Added!');
            this.router.navigate(['/admin/dashboard']);
        },
        error: (err) => this.toastr.error('Error: ' + err.message)
    });
  }
}
