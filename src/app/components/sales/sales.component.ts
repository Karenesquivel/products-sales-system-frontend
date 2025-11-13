import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Sale, SaleService } from '../../services/sale.service';
import { ConfirmDialogComponent } from '../Modals/confirm-dialog/confirm-dialog.component';
import { CreateSaleModalComponent } from '../Modals/create-sale-modal/create-sale-modal.component';
import { SaleDetailModalComponent } from '../Modals/sale-detail-modal/sale-detail-modal.component';

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  templateUrl: './sales.component.html',
  styleUrl: './sales.component.scss',
})
export class SalesComponent implements OnInit {
  displayedColumns: string[] = [
    'saleDate',
    'total',
    'remarks',
    'createdDate',
    'actions',
  ];
  dataSource = new MatTableDataSource<Sale>();
  loading = signal(false);

  constructor(
    private saleService: SaleService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadSales();
  }

  loadSales(): void {
    this.loading.set(true);
    this.saleService.getSales().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.snackBar.open(
          error.message || 'Error al cargar ventas',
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

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'COP',
    }).format(amount);
  }

  openCreateModal(): void {
    const dialogRef = this.dialog.open(CreateSaleModalComponent, {
      width: '800px',
      maxWidth: '95vw',
      disableClose: false,
      autoFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadSales();
      }
    });
  }

  openDetailModal(sale: Sale): void {
    this.dialog.open(SaleDetailModalComponent, {
      width: '700px',
      maxWidth: '95vw',
      disableClose: false,
      autoFocus: true,
      data: { saleId: sale.id },
    });
  }

  deleteSale(sale: Sale): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      maxWidth: '95vw',
      data: {
        title: 'Eliminar Venta',
        message: `¿Estás seguro de que deseas eliminar esta venta por valor de ${this.formatCurrency(
          sale.total
        )}? Esta acción no se puede deshacer.`,
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        type: 'danger',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.saleService.deleteSale(sale.id).subscribe({
          next: () => {
            this.snackBar.open('Venta eliminada exitosamente', 'Cerrar', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'bottom',
              panelClass: ['success-snackbar'],
            });
            this.loadSales();
          },
          error: (error) => {
            this.snackBar.open(
              error.message || 'Error al eliminar la venta.',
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
