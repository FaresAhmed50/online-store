import { Routes } from '@angular/router';
import { LayoutComponent } from './core/layout/layout.component';
import { LoginComponent } from './features/auth/login/login.component';
import { SignupComponent } from './features/auth/signup/signup.component';
import { BookListComponent } from './features/public/book-list/book-list.component';
import { CartComponent } from './features/customer/cart/cart.component';
import { MyOrdersComponent } from './features/customer/orders/my-orders.component';
import { DashboardComponent } from './features/admin/dashboard/dashboard.component';
import { AddBookComponent } from './features/admin/books/add-book.component';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', component: BookListComponent },
      { path: 'cart', loadComponent: () => CartComponent, canActivate: [authGuard] },
      { path: 'my-orders', loadComponent: () => MyOrdersComponent, canActivate: [authGuard] },
      { path: 'admin/dashboard', loadComponent: () => DashboardComponent, canActivate: [adminGuard] },
      { path: 'admin/add-book', loadComponent: () => AddBookComponent, canActivate: [adminGuard] },
      { path: 'profile', loadComponent: () => import('./features/auth/profile/profile.component').then(m => m.ProfileComponent), canActivate: [authGuard] },
    ]
  },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: '**', redirectTo: '' }
];
