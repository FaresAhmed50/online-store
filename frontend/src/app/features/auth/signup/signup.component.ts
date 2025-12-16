import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './signup.component.html'
})
export class SignupComponent {
  authService = inject(AuthService);
  router = inject(Router);
  toastr = inject(ToastrService);

  formData = {
    email: '',
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: ''
  };

  onSubmit(event: Event) {
    event.preventDefault();
    this.authService.signup(this.formData).subscribe({
      next: () => {
        this.toastr.success('Registration successful! Please login.');
        this.router.navigate(['/login']);
      },
      error: (err) => this.toastr.error('Registration failed: ' + (err.error?.message || err.message))
    });
  }
}
