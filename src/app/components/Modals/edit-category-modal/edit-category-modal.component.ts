import { Component, Inject, signal } from '@angular/core';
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
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Category, CategoryService } from '../../../services/category.service';

@Component({
  selector: 'app-edit-category-modal',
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
    MatSlideToggleModule,
  ],
  templateUrl: './edit-category-modal.component.html',
  styleUrl: './edit-category-modal.component.scss',
})
export class EditCategoryModalComponent {
  categoryForm: FormGroup;
  loading = signal(false);

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
    private dialogRef: MatDialogRef<EditCategoryModalComponent>,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data: Category
  ) {
    this.categoryForm = this.fb.group({
      name: [data.name, [Validators.required, Validators.minLength(3)]],
      description: [
        data.description,
        [Validators.required, Validators.minLength(10)],
      ],
      isActive: [data.isActive],
    });
  }

  onSubmit(): void {
    if (this.categoryForm.valid) {
      this.loading.set(true);
      const { name, description, isActive } = this.categoryForm.value;

      this.categoryService
        .updateCategory(this.data.id, name, description, isActive)
        .subscribe({
          next: () => {
            this.loading.set(false);
            this.snackBar.open(
              `Categoría "${name}" actualizada exitosamente`,
              'Cerrar',
              {
                duration: 4000,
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
                'Error al actualizar categoría. Intenta nuevamente.',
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
      this.markFormGroupTouched(this.categoryForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  getNameErrorMessage(): string {
    const control = this.categoryForm.get('name');
    if (control?.hasError('required')) {
      return 'El nombre es requerido';
    }
    if (control?.hasError('minlength')) {
      return 'El nombre debe tener al menos 3 caracteres';
    }
    return '';
  }

  getDescriptionErrorMessage(): string {
    const control = this.categoryForm.get('description');
    if (control?.hasError('required')) {
      return 'La descripción es requerida';
    }
    if (control?.hasError('minlength')) {
      return 'La descripción debe tener al menos 10 caracteres';
    }
    return '';
  }
}
