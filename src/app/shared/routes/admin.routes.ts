// ============================================
// ADMIN SELLER MANAGEMENT ROUTES
// Routes for Admin to manage Sellers
// ============================================

import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  // ============================================
  // SELLER MANAGEMENT
  // ============================================
  {
    path: 'sellers',
    children: [
      {
        path: '',
        loadComponent: () => import('../../pages/admin/sellers/seller-list/seller-list.component').then(m => m.SellerListComponent),
        title: 'All Sellers | Admin Dashboard'
      },
      {
        path: 'pending',
        loadComponent: () => import('../../pages/admin/sellers/seller-pending/seller-pending.component').then(m => m.SellerPendingComponent),
        title: 'Pending Sellers | Admin Dashboard'
      },
      {
        path: 'verified',
        loadComponent: () => import('../../pages/admin/sellers/seller-verified/seller-verified.component').then(m => m.SellerVerifiedComponent),
        title: 'Verified Sellers | Admin Dashboard'
      },
      {
        path: 'suspended',
        loadComponent: () => import('../../pages/admin/sellers/seller-suspended/seller-suspended.component').then(m => m.SellerSuspendedComponent),
        title: 'Suspended Sellers | Admin Dashboard'
      },
      {
        path: ':id',
        loadComponent: () => import('../../pages/admin/sellers/seller-detail/seller-detail.component').then(m => m.SellerDetailComponent),
        title: 'Seller Details | Admin Dashboard'
      }
    ]
  },

  // ============================================
  // PRODUCT MODERATION
  // ============================================
  {
    path: 'products',
    children: [
      {
        path: 'pending',
        loadComponent: () => import('../../pages/admin/products/product-pending/product-pending.component').then(m => m.ProductPendingComponent),
        title: 'Pending Products | Admin Dashboard'
      },
      {
        path: 'flagged',
        loadComponent: () => import('../../pages/admin/products/product-flagged/product-flagged.component').then(m => m.ProductFlaggedComponent),
        title: 'Flagged Products | Admin Dashboard'
      },
      {
        path: 'rejected',
        loadComponent: () => import('../../pages/admin/products/product-rejected/product-rejected.component').then(m => m.ProductRejectedComponent),
        title: 'Rejected Products | Admin Dashboard'
      },
      {
        path: ':id',
        loadComponent: () => import('../../pages/admin/products/product-moderation-detail/product-moderation-detail.component').then(m => m.ProductModerationDetailComponent),
        title: 'Product Moderation | Admin Dashboard'
      }
    ]
  },

  // ============================================
  // INVENTORY MANAGEMENT
  // ============================================
  {
    path: 'inventory',
    children: [
      {
        path: '',
        loadComponent: () => import('../../pages/admin/inventory/inventory-overview/inventory-overview.component').then(m => m.InventoryOverviewComponent),
        title: 'Inventory Overview | Admin Dashboard'
      },
      {
        path: 'low-stock',
        loadComponent: () => import('../../pages/admin/inventory/low-stock/low-stock.component').then(m => m.LowStockComponent),
        title: 'Low Stock Products | Admin Dashboard'
      },
      {
        path: 'out-of-stock',
        loadComponent: () => import('../../pages/admin/inventory/out-of-stock/out-of-stock.component').then(m => m.OutOfStockComponent),
        title: 'Out of Stock Products | Admin Dashboard'
      },
      {
        path: 'sellers',
        loadComponent: () => import('../../pages/admin/inventory/seller-inventory/seller-inventory.component').then(m => m.SellerInventoryComponent),
        title: 'Seller Inventory | Admin Dashboard'
      }
    ]
  },

  // ============================================
  // ORDERS MONITORING
  // ============================================
  {
    path: 'orders',
    children: [
      {
        path: '',
        loadComponent: () => import('../../pages/admin/orders/order-monitor-list/order-monitor-list.component').then(m => m.OrderMonitorListComponent),
        title: 'Orders Monitor | Admin Dashboard'
      },
      {
        path: 'sla-violations',
        loadComponent: () => import('../../pages/admin/orders/order-sla-violations/order-sla-violations.component').then(m => m.OrderSlaViolationsComponent),
        title: 'SLA Violations | Admin Dashboard'
      },
      {
        path: 'escalated',
        loadComponent: () => import('../../pages/admin/orders/order-escalated/order-escalated.component').then(m => m.OrderEscalatedComponent),
        title: 'Escalated Orders | Admin Dashboard'
      },
      {
        path: ':id',
        loadComponent: () => import('../../pages/admin/orders/order-monitor-detail/order-monitor-detail.component').then(m => m.OrderMonitorDetailComponent),
        title: 'Order Details | Admin Dashboard'
      }
    ]
  },

  // ============================================
  // FINANCE & SETTLEMENTS
  // ============================================
  {
    path: 'finance',
    children: [
      {
        path: 'wallets',
        loadComponent: () => import('../../pages/admin/finance/wallet-list/wallet-list.component').then(m => m.WalletListComponent),
        title: 'Seller Wallets | Admin Dashboard'
      },
      {
        path: 'wallets/:sellerId',
        loadComponent: () => import('../../pages/admin/finance/wallet-detail/wallet-detail.component').then(m => m.WalletDetailComponent),
        title: 'Wallet Details | Admin Dashboard'
      },
      {
        path: 'settlements',
        loadComponent: () => import('../../pages/admin/finance/settlement-list/settlement-list.component').then(m => m.SettlementListComponent),
        title: 'Settlements | Admin Dashboard'
      },
      {
        path: 'pending',
        loadComponent: () => import('../../pages/admin/finance/settlement-pending/settlement-pending.component').then(m => m.SettlementPendingComponent),
        title: 'Pending Payouts | Admin Dashboard'
      },
      {
        path: 'settlements/:id',
        loadComponent: () => import('../../pages/admin/finance/settlement-detail/settlement-detail.component').then(m => m.SettlementDetailComponent),
        title: 'Settlement Details | Admin Dashboard'
      }
    ]
  },

  // ============================================
  // PERFORMANCE & BADGES
  // ============================================
  {
    path: 'performance',
    children: [
      {
        path: '',
        loadComponent: () => import('../../pages/admin/performance/performance-list/performance-list.component').then(m => m.PerformanceListComponent),
        title: 'Seller Performance | Admin Dashboard'
      },
      {
        path: 'leaderboard',
        loadComponent: () => import('../../pages/admin/performance/leaderboard/leaderboard.component').then(m => m.LeaderboardComponent),
        title: 'Leaderboard | Admin Dashboard'
      },
      {
        path: 'badges',
        loadComponent: () => import('../../pages/admin/performance/badge-management/badge-management.component').then(m => m.BadgeManagementComponent),
        title: 'Badge Management | Admin Dashboard'
      },
      {
        path: ':sellerId',
        loadComponent: () => import('../../pages/admin/performance/performance-detail/performance-detail.component').then(m => m.PerformanceDetailComponent),
        title: 'Seller Performance Details | Admin Dashboard'
      }
    ]
  },

  // ============================================
  // SELLER SUPPORT & DISPUTES
  // ============================================
  {
    path: 'support',
    children: [
      {
        path: 'tickets',
        loadComponent: () => import('../../pages/admin/support/ticket-list/ticket-list.component').then(m => m.TicketListComponent),
        title: 'Support Tickets | Admin Dashboard'
      },
      {
        path: 'tickets/:id',
        loadComponent: () => import('../../pages/admin/support/ticket-detail/ticket-detail.component').then(m => m.TicketDetailComponent),
        title: 'Ticket Details | Admin Dashboard'
      },
      {
        path: 'disputes',
        loadComponent: () => import('../../pages/admin/support/dispute-list/dispute-list.component').then(m => m.DisputeListComponent),
        title: 'Disputes | Admin Dashboard'
      },
      {
        path: 'disputes/:id',
        loadComponent: () => import('../../pages/admin/support/dispute-detail/dispute-detail.component').then(m => m.DisputeDetailComponent),
        title: 'Dispute Details | Admin Dashboard'
      },
      {
        path: 'sla-breached',
        loadComponent: () => import('../../pages/admin/support/sla-breached/sla-breached.component').then(m => m.SlaBreachedComponent),
        title: 'SLA Breached Tickets | Admin Dashboard'
      }
    ]
  },

  // ============================================
  // GROWTH & PROMOTIONS
  // ============================================
  {
    path: 'growth',
    children: [
      {
        path: 'featured',
        loadComponent: () => import('../../pages/admin/growth/featured-sellers/featured-sellers.component').then(m => m.FeaturedSellersComponent),
        title: 'Featured Sellers | Admin Dashboard'
      },
      {
        path: 'campaigns',
        loadComponent: () => import('../../pages/admin/growth/campaign-list/campaign-list.component').then(m => m.CampaignListComponent),
        title: 'Campaigns | Admin Dashboard'
      },
      {
        path: 'campaigns/create',
        loadComponent: () => import('../../pages/admin/growth/campaign-create/campaign-create.component').then(m => m.CampaignCreateComponent),
        title: 'Create Campaign | Admin Dashboard'
      },
      {
        path: 'campaigns/:id',
        loadComponent: () => import('../../pages/admin/growth/campaign-detail/campaign-detail.component').then(m => m.CampaignDetailComponent),
        title: 'Campaign Details | Admin Dashboard'
      },
      {
        path: 'insights',
        loadComponent: () => import('../../pages/admin/growth/growth-insights/growth-insights.component').then(m => m.GrowthInsightsComponent),
        title: 'Growth Insights | Admin Dashboard'
      }
    ]
  }
];
