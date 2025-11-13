import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Product, ProductService } from '../../services/product.service';
import { Category, CategoryService } from '../../services/category.service';
import { ConfirmDialogComponent } from '../Modals/confirm-dialog/confirm-dialog.component';
import { CreateProductModalComponent } from '../Modals/create-product-modal/create-product-modal.component';
import { EditProductModalComponent } from '../Modals/edit-product-modal/edit-product-modal.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
  ],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss',
})
export class ProductsComponent implements OnInit {
  displayedColumns: string[] = [
    'image',
    'name',
    'category',
    'price',
    'stock',
    'status',
    'actions',
  ];
  dataSource = new MatTableDataSource<Product>();
  loading = signal(false);
  isMobile = signal(false);

  categories = signal<Category[]>([]);
  categoryFilter = new FormControl<string>('all');

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private breakpointObserver: BreakpointObserver
  ) {
    this.breakpointObserver
      .observe([Breakpoints.XSmall, Breakpoints.Small])
      .subscribe((result) => {
        this.isMobile.set(result.matches);
        this.updateDisplayedColumns();
      });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();

    // Listen to filter changes
    this.categoryFilter.valueChanges.subscribe((categoryId) => {
      this.onCategoryFilterChange(categoryId || 'all');
    });
  }

  private updateDisplayedColumns(): void {
    if (this.isMobile()) {
      this.displayedColumns = ['image', 'name', 'price', 'actions'];
    } else {
      this.displayedColumns = [
        'image',
        'name',
        'category',
        'price',
        'stock',
        'status',
        'actions',
      ];
    }
  }

  loadCategories(): void {
    this.categoryService.getActiveCategories().subscribe({
      next: (data) => {
        this.categories.set(data);
      },
      error: (error) => {
        console.error('Error al cargar categorías:', error);
      },
    });
  }

  loadProducts(): void {
    this.loading.set(true);
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.snackBar.open(
          error.message || 'Error al cargar los productos.',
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

  onCategoryFilterChange(categoryId: string): void {
    if (categoryId === 'all') {
      this.loadProducts();
    } else {
      this.loading.set(true);
      this.productService.getProductsByCategory(categoryId).subscribe({
        next: (data) => {
          this.dataSource.data = data;
          this.loading.set(false);
        },
        error: (error) => {
          this.loading.set(false);
          this.snackBar.open(
            error.message || 'Error al filtrar productos.',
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
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories().find((cat) => cat.id === categoryId);
    return category?.name || 'Sin categoría';
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price);
  }

  openCreateModal(): void {
    const dialogRef = this.dialog.open(CreateProductModalComponent, {
      width: '600px',
      maxWidth: '95vw',
      disableClose: false,
      autoFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Reload products after creating
        if (this.categoryFilter.value === 'all') {
          this.loadProducts();
        } else {
          this.onCategoryFilterChange(this.categoryFilter.value || 'all');
        }
      }
    });
  }

  openEditModal(product: Product): void {
    const dialogRef = this.dialog.open(EditProductModalComponent, {
      width: '600px',
      maxWidth: '95vw',
      disableClose: false,
      autoFocus: true,
      data: product,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Reload products after editing
        if (this.categoryFilter.value === 'all') {
          this.loadProducts();
        } else {
          this.onCategoryFilterChange(this.categoryFilter.value || 'all');
        }
      }
    });
  }

  deleteProduct(product: Product): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      maxWidth: '95vw',
      data: {
        title: 'Eliminar Producto',
        message: `¿Estás seguro de que deseas eliminar "${product.name}"? Esta acción no se puede deshacer.`,
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        type: 'danger',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.productService.deleteProduct(product.id).subscribe({
          next: () => {
            this.snackBar.open(
              `Producto "${product.name}" eliminado exitosamente`,
              'Cerrar',
              {
                duration: 3000,
                horizontalPosition: 'center',
                verticalPosition: 'bottom',
                panelClass: ['success-snackbar'],
              }
            );
            this.loadProducts();
          },
          error: (error) => {
            this.snackBar.open(
              error.message || 'Error al eliminar el producto.',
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
    });
  }
}
