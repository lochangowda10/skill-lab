import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  menuItems = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Items', icon: 'inventory_2', route: '/items' },
    { label: 'Warehouses', icon: 'warehouse', route: '/warehouses' },
    { label: 'Receipts', icon: 'receipt_long', route: '/receipts' },
    { label: 'Issues', icon: 'inventory', route: '/issues' },
    { label: 'Transfers', icon: 'swap_horiz', route: '/transfers' },
    { label: 'Inventory', icon: 'storage', route: '/inventory' }
  ];
}