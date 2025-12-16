import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  authService = inject(AuthService);
  router = inject(Router);
  toastr = inject(ToastrService);

  username = '';
  password = '';
  type: 'customer' | 'admin' = 'customer';

  onSubmit(event: Event) {
    event.preventDefault();
    const credentials = { username: this.username, password: this.password };

    if (this.type === 'admin') {
      this.authService.adminLogin(credentials).subscribe({
        next: () => this.router.navigate(['/admin/dashboard']),
        error: (err) => this.toastr.error('Login failed: ' + (err.error?.message || err.message))
      });
    } else {
      this.authService.customerLogin(credentials).subscribe({
        next: () => this.router.navigate(['/']),
        error: (err) => this.toastr.error('Login failed: ' + (err.error?.message || err.message))
      });
    }
  }
}
