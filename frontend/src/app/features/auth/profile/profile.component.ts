import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  authService = inject(AuthService);
  toastr = inject(ToastrService);
  router = inject(Router);

  user = this.authService.currentUser;
  editData: any = {};

  ngOnInit() {
    if (!this.user()) {
        this.router.navigate(['/login']);
        return;
    }
    // Deep copy to avoid modifying signal directly before save
    this.editData = JSON.parse(JSON.stringify(this.user()));
    this.editData.password = ''; // Don't show hash or old password, reset for input
  }

  updateProfile() {
    const isCustomer = this.user()?.type === 'customer';
    const update$ = isCustomer 
        ? this.authService.updateCustomerProfile(this.editData)
        : this.authService.updateAdminProfile(this.editData);

    update$.subscribe({
        next: (res) => {
            this.toastr.success('Profile updated successfully!');
            // Ideally also clear password field
            this.editData.password = '';
        },
        error: (err) => {
            this.toastr.error('Update failed: ' + (err.error?.message || err.message));
        }
    });
  }
}
