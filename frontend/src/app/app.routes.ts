import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'items',
    children: [
      {
        path: '',
        loadComponent: () => import('./features/items/item-list/item-list.component').then(m => m.ItemListComponent)
      },
      {
        path: 'new',
        loadComponent: () => import('./features/items/item-form/item-form.component').then(m => m.ItemFormComponent)
      },
      {
        path: ':id',
        loadComponent: () => import('./features/items/item-detail/item-detail.component').then(m => m.ItemDetailComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () => import('./features/items/item-form/item-form.component').then(m => m.ItemFormComponent)
      }
    ]
  },
  {
    path: 'warehouses',
    children: [
      {
        path: '',
        loadComponent: () => import('./features/warehouses/warehouse-list/warehouse-list.component').then(m => m.WarehouseListComponent)
      },
      {
        path: 'new',
        loadComponent: () => import('./features/warehouses/warehouse-form/warehouse-form.component').then(m => m.WarehouseFormComponent)
      },
      {
        path: ':id',
        loadComponent: () => import('./features/warehouses/warehouse-detail/warehouse-detail.component').then(m => m.WarehouseDetailComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () => import('./features/warehouses/warehouse-form/warehouse-form.component').then(m => m.WarehouseFormComponent)
      }
    ]
  },
  {
    path: 'receipts',
    children: [
      {
        path: '',
        loadComponent: () => import('./features/receipts/receipt-list/receipt-list.component').then(m => m.ReceiptListComponent)
      },
      {
        path: 'new',
        loadComponent: () => import('./features/receipts/receipt-form/receipt-form.component').then(m => m.ReceiptFormComponent)
      },
      {
        path: ':id',
        loadComponent: () => import('./features/receipts/receipt-detail/receipt-detail.component').then(m => m.ReceiptDetailComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () => import('./features/receipts/receipt-form/receipt-form.component').then(m => m.ReceiptFormComponent)
      }
    ]
  },
  {
    path: 'issues',
    children: [
      {
        path: '',
        loadComponent: () => import('./features/issues/issue-list/issue-list.component').then(m => m.IssueListComponent)
      },
      {
        path: 'new',
        loadComponent: () => import('./features/issues/issue-form/issue-form.component').then(m => m.IssueFormComponent)
      },
      {
        path: ':id',
        loadComponent: () => import('./features/issues/issue-detail/issue-detail.component').then(m => m.IssueDetailComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () => import('./features/issues/issue-form/issue-form.component').then(m => m.IssueFormComponent)
      }
    ]
  },
  {
    path: 'transfers',
    children: [
      {
        path: '',
        loadComponent: () => import('./features/transfers/transfer-list/transfer-list.component').then(m => m.TransferListComponent)
      },
      {
        path: 'new',
        loadComponent: () => import('./features/transfers/transfer-form/transfer-form.component').then(m => m.TransferFormComponent)
      },
      {
        path: ':id',
        loadComponent: () => import('./features/transfers/transfer-detail/transfer-detail.component').then(m => m.TransferDetailComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () => import('./features/transfers/transfer-form/transfer-form.component').then(m => m.TransferFormComponent)
      }
    ]
  },
  {
    path: 'inventory',
    loadComponent: () => import('./features/inventory/inventory-balance/inventory-balance.component').then(m => m.InventoryBalanceComponent)
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];