import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex">
            <div class="flex-shrink-0 flex items-center">
              <a routerLink="/" class="text-xl font-bold text-gray-800">BookStore</a>
            </div>
            <div class="hidden sm:ml-6 sm:flex sm:space-x-8">
              <a routerLink="/" 
                 class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                 routerLinkActive="border-indigo-500 text-gray-900">
                Home
              </a>
              @if (authService.currentUser()?.type === 'admin') {
                <a routerLink="/admin/dashboard" 
                   class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                   routerLinkActive="border-indigo-500 text-gray-900">
                  Dashboard
                </a>
      
              }
            </div>
          </div>
          <div class="flex items-center">
            @if (authService.currentUser(); as user) {
               <span class="text-gray-700 text-sm mr-4">Hello, {{ user.username }}</span>
               
               @if (user.type === 'customer') {
                 <a routerLink="/cart" class="text-gray-500 hover:text-gray-700 mr-4">
                   Cart
                 </a>
                 
                <a routerLink="/my-orders" class="text-gray-500 hover:text-gray-700 mr-4">
                   Orders
                 </a>
               }

               <a routerLink="/profile" class="text-gray-500 hover:text-gray-700 mr-4">
                   Profile
                 </a>
               <button (click)="authService.logout()" class="text-red-600 hover:text-red-800 text-sm font-medium">
                 Logout
               </button>
            } @else {
              <a routerLink="/login" class="text-gray-500 hover:text-gray-900 text-sm font-medium mr-4">Login</a>
              <a routerLink="/signup" class="bg-indigo-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">Sign up</a>
            }
          </div>
        </div>
      </div>
    </nav>
  `
})
export class HeaderComponent {
  authService = inject(AuthService);
}
