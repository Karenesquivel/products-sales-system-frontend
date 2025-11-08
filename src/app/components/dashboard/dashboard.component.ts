import { Component, signal, computed, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { AuthService } from '../../services/auth.service';

interface MenuItem {
  icon: string;
  label: string;
  route: string;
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
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  @ViewChild('drawer') drawer!: MatSidenav;

  isMobile = signal(false);
  isTablet = signal(false);
  user = computed(() => this.authService.user());

  menuItems: MenuItem[] = [
    { icon: 'dashboard', label: 'Panel Principal', route: '/dashboard' },
    { icon: 'inventory_2', label: 'Productos', route: '/dashboard/products' },
    { icon: 'shopping_cart', label: 'Ventas', route: '/dashboard/sales' },
    { icon: 'people', label: 'Clientes', route: '/dashboard/customers' },
    { icon: 'bar_chart', label: 'Reportes', route: '/dashboard/reports' },
    { icon: 'settings', label: 'Configuración', route: '/dashboard/settings' },
  ];

  constructor(
    public authService: AuthService,
    private router: Router,
    private breakpointObserver: BreakpointObserver
  ) {
    // Observe screen size changes
    this.breakpointObserver
      .observe([Breakpoints.XSmall, Breakpoints.Small])
      .subscribe((result) => {
        this.isMobile.set(result.breakpoints[Breakpoints.XSmall]);
        this.isTablet.set(result.breakpoints[Breakpoints.Small]);
      });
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
}
