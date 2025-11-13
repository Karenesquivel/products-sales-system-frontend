import { Component, OnInit, signal, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Product, ProductService } from '../../../services/product.service';
import { Category, CategoryService } from '../../../services/category.service';

@Component({
  selector: 'app-edit-product-modal',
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
    MatSlideToggleModule,
  ],
  templateUrl: './edit-product-modal.component.html',
  styleUrl: './edit-product-modal.component.scss',
})
export class EditProductModalComponent implements OnInit {
  productForm: FormGroup;
  loading = signal(false);
  categories = signal<Category[]>([]);
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  hasImageChanged = false;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService,
    private dialogRef: MatDialogRef<EditProductModalComponent>,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data: Product
  ) {
    this.productForm = this.fb.group({
      categoryId: [data.categoryId, [Validators.required]],
      name: [data.name, [Validators.required, Validators.minLength(3)]],
      price: [
        data.price,
        [
          Validators.required,
          Validators.min(0),
          Validators.pattern(/^\d+(\.\d{1,2})?$/),
        ],
      ],
      stock: [
        data.stock,
        [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)],
      ],
      isActive: [data.isActive],
    });

    // Set initial image preview
    this.imagePreview = data.imageUrl;
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getActiveCategories().subscribe({
      next: (data) => {
        this.categories.set(data);
      },
      error: (error) => {
        console.error('Error al cargar categorías:', error);
        this.snackBar.open(
          'Error al cargar las categorías. Por favor, recarga la página.',
          'Cerrar',
          {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['error-snackbar'],
          }
        );
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.snackBar.open(
          'Por favor, selecciona un archivo de imagen válido',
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

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.snackBar.open('La imagen no debe superar los 5MB', 'Cerrar', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'bottom',
          panelClass: ['error-snackbar'],
        });
        return;
      }

      this.selectedFile = file;
      this.hasImageChanged = true;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.selectedFile = null;
    this.imagePreview = this.data.imageUrl; // Restore original image
    this.hasImageChanged = false;
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.loading.set(true);
      const formValues = this.productForm.value;

      // Create FormData
      const formData = new FormData();
      formData.append('categoryId', formValues.categoryId);
      formData.append('name', formValues.name);
      formData.append('price', parseFloat(formValues.price).toString());
      formData.append('stock', parseInt(formValues.stock, 10).toString());
      formData.append('isActive', formValues.isActive.toString());

      // If image changed, send the file; otherwise, send the URL
      if (this.hasImageChanged && this.selectedFile) {
        formData.append('image', this.selectedFile);
      } else {
        formData.append('imageUrl', this.data.imageUrl);
      }

      this.productService.updateProduct(this.data.id, formData).subscribe({
        next: () => {
          this.loading.set(false);
          this.snackBar.open(
            `Producto "${formValues.name}" actualizado exitosamente`,
            'Cerrar',
            {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'bottom',
              panelClass: ['success-snackbar'],
            }
          );
          this.dialogRef.close(true);
        },
        error: (error) => {
          this.loading.set(false);
          this.snackBar.open(
            error.message ||
              'Error al actualizar producto. Intenta nuevamente.',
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
    } else {
      this.markFormGroupTouched(this.productForm);
    }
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

  getCategoryErrorMessage(): string {
    const control = this.productForm.get('categoryId');
    if (control?.hasError('required')) {
      return 'Debes seleccionar una categoría';
    }
    return '';
  }

  getNameErrorMessage(): string {
    const control = this.productForm.get('name');
    if (control?.hasError('required')) {
      return 'El nombre es requerido';
    }
    if (control?.hasError('minlength')) {
      return 'El nombre debe tener al menos 3 caracteres';
    }
    return '';
  }

  getPriceErrorMessage(): string {
    const control = this.productForm.get('price');
    if (control?.hasError('required')) {
      return 'El precio es requerido';
    }
    if (control?.hasError('min')) {
      return 'El precio debe ser mayor o igual a 0';
    }
    if (control?.hasError('pattern')) {
      return 'Ingresa un precio válido (ej: 1200 o 1200.50)';
    }
    return '';
  }

  getStockErrorMessage(): string {
    const control = this.productForm.get('stock');
    if (control?.hasError('required')) {
      return 'El stock es requerido';
    }
    if (control?.hasError('min')) {
      return 'El stock debe ser mayor o igual a 0';
    }
    if (control?.hasError('pattern')) {
      return 'El stock debe ser un número entero';
    }
    return '';
  }
}
