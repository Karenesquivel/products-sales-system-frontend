import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import {
  SaleService,
  CreateSaleRequest,
  CreateSaleItemRequest,
} from '../../../services/sale.service';
import { Product, ProductService } from '../../../services/product.service';
import { AuthService } from '../../../services/auth.service';

interface SaleItemDisplay extends CreateSaleItemRequest {
  productName: string;
}

@Component({
  selector: 'app-create-sale-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatListModule,
    MatDividerModule,
  ],
  templateUrl: './create-sale-modal.component.html',
  styleUrl: './create-sale-modal.component.scss',
})
export class CreateSaleModalComponent implements OnInit {
  saleForm: FormGroup;
  itemForm: FormGroup;
  loading = signal(false);
  products = signal<Product[]>([]);
  saleItems = signal<SaleItemDisplay[]>([]);
  selectedProduct = signal<Product | null>(null);

  constructor(
    private fb: FormBuilder,
    private saleService: SaleService,
    private productService: ProductService,
    private authService: AuthService,
    private dialogRef: MatDialogRef<CreateSaleModalComponent>,
    private snackBar: MatSnackBar
  ) {
    this.saleForm = this.fb.group({
      remarks: ['', [Validators.maxLength(500)]],
    });

    this.itemForm = this.fb.group({
      productId: ['', [Validators.required]],
      quantity: [1, [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit(): void {
    this.loadProducts();

    // Watch for product selection changes
    this.itemForm.get('productId')?.valueChanges.subscribe((productId) => {
      const product = this.products().find((p) => p.id === productId);
      this.selectedProduct.set(product || null);
    });
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data) => {
        // Filter only active products with stock
        this.products.set(data.filter((p) => p.isActive && p.stock > 0));
      },
      error: (error) => {
        console.error('Error al cargar productos:', error);
        this.snackBar.open(
          'Error al cargar productos. Intenta nuevamente.',
          'Cerrar',
          {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['error-snackbar'],
          }
        );
      },
    });
  }

  addItem(): void {
    if (this.itemForm.valid && this.selectedProduct()) {
      const product = this.selectedProduct()!;
      const quantity = this.itemForm.get('quantity')?.value;

      // Validate stock
      if (quantity > product.stock) {
        this.snackBar.open(
          `Stock insuficiente. Disponible: ${product.stock}`,
          'Cerrar',
          {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['error-snackbar'],
          }
        );
        return;
      }

      // Check if product already exists in sale items
      const existingItem = this.saleItems().find(
        (item) => item.productId === product.id
      );
      if (existingItem) {
        this.snackBar.open('Este producto ya está en la lista', 'Cerrar', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'bottom',
          panelClass: ['error-snackbar'],
        });
        return;
      }

      const newItem: SaleItemDisplay = {
        productId: product.id,
        productName: product.name,
        quantity: quantity,
        unitPrice: product.price,
        subtotal: quantity * product.price,
      };

      this.saleItems.set([...this.saleItems(), newItem]);

      // Reset item form
      this.itemForm.reset({ productId: '', quantity: 1 });
      this.selectedProduct.set(null);
    } else {
      this.markFormGroupTouched(this.itemForm);
    }
  }

  removeItem(index: number): void {
    const items = [...this.saleItems()];
    items.splice(index, 1);
    this.saleItems.set(items);
  }

  calculateTotal(): number {
    return this.saleItems().reduce((sum, item) => sum + item.subtotal, 0);
  }

  onSubmit(): void {
    if (this.saleItems().length === 0) {
      this.snackBar.open(
        'Debes agregar al menos un producto a la venta',
        'Cerrar',
        {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'bottom',
          panelClass: ['error-snackbar'],
        }
      );
      return;
    }

    const user = this.authService.user();
    if (!user) {
      this.snackBar.open('Usuario no autenticado', 'Cerrar', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'bottom',
        panelClass: ['error-snackbar'],
      });
      return;
    }

    this.loading.set(true);

    const request: CreateSaleRequest = {
      userId: user.userId,
      saleDate: new Date().toISOString(),
      total: this.calculateTotal(),
      remarks: this.saleForm.get('remarks')?.value || '',
      saleItems: this.saleItems().map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
    };

    this.saleService.createSale(request).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.snackBar.open('Venta creada exitosamente', 'Cerrar', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'bottom',
          panelClass: ['success-snackbar'],
        });
        this.dialogRef.close(response);
      },
      error: (error) => {
        this.loading.set(false);
        this.snackBar.open(
          error.message || 'Error al crear venta. Intenta nuevamente.',
          'Cerrar',
          {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['error-snackbar'],
          }
        );
      },
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  }

  getProductErrorMessage(): string {
    const control = this.itemForm.get('productId');
    if (control?.hasError('required')) {
      return 'Debes seleccionar un producto';
    }
    return '';
  }

  getQuantityErrorMessage(): string {
    const control = this.itemForm.get('quantity');
    if (control?.hasError('required')) {
      return 'La cantidad es requerida';
    }
    if (control?.hasError('min')) {
      return 'La cantidad debe ser mayor a 0';
    }
    return '';
  }
}
