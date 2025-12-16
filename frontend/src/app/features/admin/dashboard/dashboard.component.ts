import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ReportService } from '../../../core/services/report.service';
import { OrderService } from '../../../core/services/order.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  reportService = inject(ReportService);
  orderService = inject(OrderService);
  toastr = inject(ToastrService);

  salesLastMonth = signal<any>(null);
  dailySalesDate = new Date().toISOString().split('T')[0]; // Default to today
  dailySalesResult = signal<number | null>(null);
  topCustomers = signal<any[]>([]);
  topBooks = signal<any[]>([]);
  replenishments = signal<any[]>([]);

  ngOnInit() {
    this.reportService.getSalesLastMonth().subscribe(data => this.salesLastMonth.set(data));
    this.reportService.getTopCustomers().subscribe(data => this.topCustomers.set(data));
    this.reportService.getTopBooks().subscribe(data => this.topBooks.set(data));
    
    this.loadReplenishments();
    this.checkDailySales(); // Auto check for today
  }

  loadReplenishments() {
    this.orderService.getReplenishments().subscribe(data => this.replenishments.set(data));
  }

  checkDailySales() {
    if (!this.dailySalesDate) return;
    this.reportService.getDailySales(this.dailySalesDate).subscribe(data => {
       this.dailySalesResult.set(data.Total_Sales_For_Date);
    });
  }

  confirmOrder(id: number) {
    if (confirm('Confirm receipt of these books? Inventory will be updated.')) {
        this.orderService.confirmReplenishment(id).subscribe({
            next: () => {
                this.toastr.success('Confirmed!');
                this.loadReplenishments();
            },
            error: (err) => this.toastr.error('Error: ' + err.message)
        });
    }
  }
}
