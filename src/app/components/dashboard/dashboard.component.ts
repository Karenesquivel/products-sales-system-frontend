import { Component, signal, computed, ViewChild, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { AuthService } from '../../services/auth.service';
import {
  DashboardService,
  DashboardStats,
} from '../../services/dashboard.service';
import { CreateCategoryModalComponent } from '../Modals/create-category-modal/create-category-modal.component';
import { CreateProductModalComponent } from '../Modals/create-product-modal/create-product-modal.component';
import { CreateSaleModalComponent } from '../Modals/create-sale-modal/create-sale-modal.component';

interface MenuItem {
  icon: string;
  label: string;
  route: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    MatCardModule,
    MatTooltipModule,
    MatDialogModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  @ViewChild('drawer') drawer!: MatSidenav;

  isMobile = signal(false);
  isTablet = signal(false);
  hasChildRoute = signal(false);
  user = computed(() => this.authService.user());

  // Dashboard stats
  stats = signal<DashboardStats | null>(null);
  loadingStats = signal(false);

  menuItems: MenuItem[] = [
    { icon: 'dashboard', label: 'Panel Principal', route: '/dashboard' },
    { icon: 'inventory_2', label: 'Productos', route: '/dashboard/products' },
    { icon: 'shopping_cart', label: 'Ventas', route: '/dashboard/sales' },
    { icon: 'people', label: 'Usuarios', route: '/dashboard/users' },
    { icon: 'category', label: 'Categorías', route: '/dashboard/categories' },
    {
      icon: 'bar_chart',
      label: 'Reportes',
      route: '/dashboard/reports',
      disabled: true,
    },
  ];

  constructor(
    public authService: AuthService,
    private router: Router,
    private breakpointObserver: BreakpointObserver,
    private dialog: MatDialog,
    private dashboardService: DashboardService
  ) {
    // Observe screen size changes
    this.breakpointObserver
      .observe([Breakpoints.XSmall, Breakpoints.Small])
      .subscribe((result) => {
        this.isMobile.set(result.breakpoints[Breakpoints.XSmall]);
        this.isTablet.set(result.breakpoints[Breakpoints.Small]);
      });

    // Detect child route activation
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateChildRouteStatus();
      });

    // Initial check
    this.updateChildRouteStatus();
  }

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  loadDashboardStats(): void {
    this.loadingStats.set(true);
    this.dashboardService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loadingStats.set(false);
      },
      error: (error) => {
        console.error('Error al cargar estadísticas:', error);
        this.loadingStats.set(false);
        // Set default values on error
        this.stats.set({
          totalCategories: 0,
          totalProducts: 0,
          totalSales: 0,
          totalUsers: 0,
        });
      },
    });
  }

  private updateChildRouteStatus(): void {
    const currentUrl = this.router.url;
    this.hasChildRoute.set(
      currentUrl !== '/dashboard' && currentUrl.startsWith('/dashboard/')
    );
  }

  hasActiveChildRoute(): boolean {
    return this.hasChildRoute();
  }

  getSidenavMode(): 'side' | 'over' {
    return this.isMobile() || this.isTablet() ? 'over' : 'side';
  }

  getSidenavOpened(): boolean {
    return !(this.isMobile() || this.isTablet());
  }

  closeSidenavIfMobile(): void {
    if (this.isMobile() || this.isTablet()) {
      this.drawer?.close();
    }
  }

  logout(): void {
    this.authService.logout();
  }

  getUserInitials(): string {
    const user = this.user();
    if (!user) return 'U';
    return user.userName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getUserName(): string {
    const user = this.user();
    return user?.userName || 'Usuario';
  }

  openCreateCategoryModal(): void {
    const dialogRef = this.dialog.open(CreateCategoryModalComponent, {
      width: '500px',
      maxWidth: '95vw',
      disableClose: false,
      autoFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.router.navigate(['/dashboard/categories']);
      }
    });
  }

  openCreateProductModal(): void {
    const dialogRef = this.dialog.open(CreateProductModalComponent, {
      width: '600px',
      maxWidth: '95vw',
      disableClose: false,
      autoFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.router.navigate(['/dashboard/products']);
      }
    });
  }

  openCreateSaleModal(): void {
    const dialogRef = this.dialog.open(CreateSaleModalComponent, {
      width: '800px',
      maxWidth: '95vw',
      disableClose: false,
      autoFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.router.navigate(['/dashboard/sales']);
      }
    });
  }
}
