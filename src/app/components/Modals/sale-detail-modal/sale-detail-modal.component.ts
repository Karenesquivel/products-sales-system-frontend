import { Component, Inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { Sale, SaleService } from '../../../services/sale.service';
import { Product, ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-sale-detail-modal',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatListModule,
    MatDividerModule,
    MatCardModule,
  ],
  templateUrl: './sale-detail-modal.component.html',
  styleUrl: './sale-detail-modal.component.scss',
})
export class SaleDetailModalComponent implements OnInit {
  loading = signal(true);
  sale = signal<Sale | null>(null);
  productsMap = signal<Map<string, Product>>(new Map());

  constructor(
    private saleService: SaleService,
    private productService: ProductService,
    private dialogRef: MatDialogRef<SaleDetailModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { saleId: string }
  ) {}

  ngOnInit(): void {
    this.loadSaleDetail();
  }

  loadSaleDetail(): void {
    this.loading.set(true);

    this.saleService.getSaleById(this.data.saleId).subscribe({
      next: (sale) => {
        this.sale.set(sale);
        this.loadProducts(sale);
      },
      error: (error) => {
        console.error('Error al cargar detalle de venta:', error);
        this.loading.set(false);
      },
    });
  }

  loadProducts(sale: Sale): void {
    if (sale.saleItems.length === 0) {
      this.loading.set(false);
      return;
    }

    this.productService.getProducts().subscribe({
      next: (products) => {
        const map = new Map<string, Product>();
        products.forEach((product) => {
          map.set(product.id, product);
        });
        this.productsMap.set(map);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error al cargar productos:', error);
        this.loading.set(false);
      },
    });
  }

  getProductName(productId: string): string {
    return this.productsMap().get(productId)?.name || 'Producto desconocido';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
