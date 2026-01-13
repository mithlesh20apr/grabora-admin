import { CommonModule } from '@angular/common';
import { Component, ElementRef, QueryList, ViewChildren, ChangeDetectorRef } from '@angular/core';
import { SidebarService } from '../../services/sidebar.service';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { SafeHtmlPipe } from '../../pipe/safe-html.pipe';
import { combineLatest, Subscription } from 'rxjs';

type NavItem = {
  name: string;
  icon: string;
  path?: string;
  new?: boolean;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

@Component({
  selector: 'app-sidebar',
  imports: [
    CommonModule,
    RouterModule,
    SafeHtmlPipe
  ],
  templateUrl: './app-sidebar.component.html',
})
export class AppSidebarComponent {

  // Main nav items - Organized for E-commerce Admin
  navItems: NavItem[] = [
    // ═══════════════════════════════════════════════════
    // 1. DASHBOARD
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.5 3.25C4.25736 3.25 3.25 4.25736 3.25 5.5V8.99998C3.25 10.2426 4.25736 11.25 5.5 11.25H9C10.2426 11.25 11.25 10.2426 11.25 8.99998V5.5C11.25 4.25736 10.2426 3.25 9 3.25H5.5ZM4.75 5.5C4.75 5.08579 5.08579 4.75 5.5 4.75H9C9.41421 4.75 9.75 5.08579 9.75 5.5V8.99998C9.75 9.41419 9.41421 9.74998 9 9.74998H5.5C5.08579 9.74998 4.75 9.41419 4.75 8.99998V5.5ZM5.5 12.75C4.25736 12.75 3.25 13.7574 3.25 15V18.5C3.25 19.7426 4.25736 20.75 5.5 20.75H9C10.2426 20.75 11.25 19.7427 11.25 18.5V15C11.25 13.7574 10.2426 12.75 9 12.75H5.5ZM4.75 15C4.75 14.5858 5.08579 14.25 5.5 14.25H9C9.41421 14.25 9.75 14.5858 9.75 15V18.5C9.75 18.9142 9.41421 19.25 9 19.25H5.5C5.08579 19.25 4.75 18.9142 4.75 18.5V15ZM12.75 5.5C12.75 4.25736 13.7574 3.25 15 3.25H18.5C19.7426 3.25 20.75 4.25736 20.75 5.5V8.99998C20.75 10.2426 19.7426 11.25 18.5 11.25H15C13.7574 11.25 12.75 10.2426 12.75 8.99998V5.5ZM15 4.75C14.5858 4.75 14.25 5.08579 14.25 5.5V8.99998C14.25 9.41419 14.5858 9.74998 15 9.74998H18.5C18.9142 9.74998 19.25 9.41419 19.25 8.99998V5.5C19.25 5.08579 18.9142 4.75 18.5 4.75H15ZM15 12.75C13.7574 12.75 12.75 13.7574 12.75 15V18.5C12.75 19.7426 13.7574 20.75 15 20.75H18.5C19.7426 20.75 20.75 19.7427 20.75 18.5V15C20.75 13.7574 19.7426 12.75 18.5 12.75H15ZM14.25 15C14.25 14.5858 14.5858 14.25 15 14.25H18.5C18.9142 14.25 19.25 14.5858 19.25 15V18.5C19.25 18.9142 18.9142 19.25 18.5 19.25H15C14.5858 19.25 14.25 18.9142 14.25 18.5V15Z" fill="currentColor"></path></svg>`,
      name: "Dashboard",
      path: "/dashboard",
    },

    // ═══════════════════════════════════════════════════
    // 2. CATALOG MANAGEMENT (Products, Categories, Inventory)
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20.59 13.41L13.42 20.58C13.2343 20.766 13.0137 20.9135 12.7709 21.0141C12.5281 21.1148 12.2678 21.1666 12.005 21.1666C11.7422 21.1666 11.4819 21.1148 11.2391 21.0141C10.9963 20.9135 10.7757 20.766 10.59 20.58L2 12V2H12L20.59 10.59C20.9625 10.9647 21.1716 11.4716 21.1716 12C21.1716 12.5284 20.9625 13.0353 20.59 13.41V13.41Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 7H7.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      name: "Catalog",
      subItems: [
        { name: "All Products", path: "/dashboard/products" },
        { name: "Add Product", path: "/dashboard/products/add" },
        { name: "All Categories", path: "/dashboard/categories" },
        { name: "Add Category", path: "/dashboard/categories/add" },
        { name: "Inventory", path: "/dashboard/inventory" },
        { name: "Add Stock", path: "/dashboard/inventory/add" },
      ],
    },

    // ═══════════════════════════════════════════════════
    // 3. SALES (Orders, Payments, Coupons, Refunds)
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 2L3 6V20C3 20.5304 3.21071 21.0391 3.58579 21.4142C3.96086 21.7893 4.46957 22 5 22H19C19.5304 22 20.0391 21.7893 20.4142 21.4142C20.7893 21.0391 21 20.5304 21 20V6L18 2H6Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 6H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 10C16 11.0609 15.5786 12.0783 14.8284 12.8284C14.0783 13.5786 13.0609 14 12 14C10.9391 14 9.92172 13.5786 9.17157 12.8284C8.42143 12.0783 8 11.0609 8 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      name: "Sales",
      subItems: [
        { name: "All Orders", path: "/dashboard/orders" },
        { name: "Create Order", path: "/dashboard/orders/add" },
        { name: "Payments", path: "/dashboard/payments" },
        { name: "All Coupons", path: "/dashboard/coupons" },
        { name: "Create Coupon", path: "/dashboard/coupons/add" },
        { name: "Refunds", path: "/dashboard/refunds" },
      ],
    },

    // ═══════════════════════════════════════════════════
    // 4. SHIPPING & DELIVERY
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 17h12a2 2 0 002-2v-7a2 2 0 00-2-2H8v11zm0 0H6a2 2 0 01-2-2V9a2 2 0 012-2h2v10zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      name: "Shipping",
      subItems: [
        { name: "Shipments", path: "/dashboard/delivery/shipments" },
        { name: "Track Orders", path: "/dashboard/delivery/track" },
        { name: "Pincodes", path: "/dashboard/delivery/pincodes" },
      ],
    },

    // ═══════════════════════════════════════════════════
    // 5. CUSTOMERS & SUPPORT
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      name: "Customers",
      subItems: [
        { name: "All Customers", path: "/dashboard/users" },
        { name: "Add Customer", path: "/dashboard/users/add" },
        { name: "Support Tickets", path: "/dashboard/support/tickets" },
        { name: "Support Dashboard", path: "/dashboard/support/dashboard", new: true },
      ],
    },

    // ═══════════════════════════════════════════════════
    // 6. WEBSITE & CONTENT
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9.55228 21 10 20.5523 10 20V16C10 15.4477 10.4477 15 11 15H13C13.5523 15 14 15.4477 14 16V20C14 20.5523 14.4477 21 15 21M9 21H15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      name: "Website",
      subItems: [
        { name: "Banners", path: "/dashboard/homepage/banners" },
        { name: "Home Categories", path: "/dashboard/homepage/categories" },
        { name: "FAQ", path: "/dashboard/questions" },
      ],
    },

    // ═══════════════════════════════════════════════════
    // ADMIN SECTION DIVIDER
    // ═══════════════════════════════════════════════════

    // ═══════════════════════════════════════════════════
    // 7. ADMIN: SELLER MANAGEMENT
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 21V19C19 17.9391 18.5786 16.9217 17.8284 16.1716C17.0783 15.4214 16.0609 15 15 15H9C7.93913 15 6.92172 15.4214 6.17157 16.1716C5.42143 16.9217 5 17.9391 5 19V21M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 14L15 17M15 14L12 17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
      name: "Seller Management",
      new: true,
      subItems: [
        { name: "All Sellers", path: "/dashboard/admin/sellers", new: true },
        { name: "Pending Approval", path: "/dashboard/admin/sellers/pending" },
        { name: "Verified Sellers", path: "/dashboard/admin/sellers/verified" },
        { name: "Suspended", path: "/dashboard/admin/sellers/suspended" },
        { name: "Seller Wallets", path: "/dashboard/admin/finance/wallets" },
        { name: "Settlements", path: "/dashboard/admin/finance/settlements" },
        { name: "Pending Payouts", path: "/dashboard/admin/finance/pending" },
      ],
    },

    // ═══════════════════════════════════════════════════
    // 7.5 SELLER ADMIN (v2 API)
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      name: "Seller Admin (v2)",
      new: true,
      subItems: [
        { name: "Seller Dashboard", path: "/dashboard/seller-admin", new: true },
      ],
    },

    // ═══════════════════════════════════════════════════
    // 8. ADMIN: INVENTORY MANAGEMENT
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      name: "Inventory Mgmt",
      new: true,
      subItems: [
        { name: "Overview", path: "/dashboard/admin/inventory", new: true },
        { name: "Low Stock", path: "/dashboard/admin/inventory/low-stock" },
        { name: "Out of Stock", path: "/dashboard/admin/inventory/out-of-stock" },
        { name: "By Seller", path: "/dashboard/admin/inventory/sellers" },
      ],
    },

    // ═══════════════════════════════════════════════════
    // 9. ADMIN: MODERATION & MONITORING
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 12L11 14L15 10M20.618 5.984C17.456 6.325 14.22 5.237 12 3C9.78 5.237 6.544 6.325 3.382 5.984C3.128 6.967 3 8.003 3 9.064C3 14.244 6.876 18.611 12 20C17.124 18.611 21 14.244 21 9.064C21 8.003 20.872 6.967 20.618 5.984Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      name: "Moderation",
      new: true,
      subItems: [
        { name: "Pending Products", path: "/dashboard/admin/products/pending", new: true },
        { name: "Flagged Products", path: "/dashboard/admin/products/flagged" },
        { name: "Rejected Products", path: "/dashboard/admin/products/rejected" },
        { name: "Order Monitor", path: "/dashboard/admin/orders", new: true },
        { name: "SLA Violations", path: "/dashboard/admin/orders/sla-violations" },
        { name: "Escalated Orders", path: "/dashboard/admin/orders/escalated" },
      ],
    },

    // ═══════════════════════════════════════════════════
    // 10. ADMIN: SUPPORT & DISPUTES
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 10H8.01M12 10H12.01M16 10H16.01M9 16H5C3.89543 16 3 15.1046 3 14V6C3 4.89543 3.89543 4 5 4H19C20.1046 4 21 4.89543 21 6V14C21 15.1046 20.1046 16 19 16H14L9 21V16Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      name: "Seller Support",
      new: true,
      subItems: [
        { name: "Support Tickets", path: "/dashboard/admin/support/tickets", new: true },
        { name: "Disputes", path: "/dashboard/admin/support/disputes" },
        { name: "SLA Breached", path: "/dashboard/admin/support/sla-breached" },
      ],
    },

    // ═══════════════════════════════════════════════════
    // 11. ADMIN: ANALYTICS & GROWTH
    // ═══════════════════════════════════════════════════
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 8V16M12 11V16M8 14V16M6 20H18C19.1046 20 20 19.1046 20 18V6C20 4.89543 19.1046 4 18 4H6C4.89543 4 4 4.89543 4 6V18C4 19.1046 4.89543 20 6 20Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      name: "Analytics",
      new: true,
      subItems: [
        { name: "Seller Ratings", path: "/dashboard/admin/performance", new: true },
        { name: "Leaderboard", path: "/dashboard/admin/performance/leaderboard" },
        { name: "Badges", path: "/dashboard/admin/performance/badges" },
        { name: "Featured Sellers", path: "/dashboard/admin/growth/featured" },
        { name: "Campaigns", path: "/dashboard/admin/growth/campaigns" },
        { name: "Growth Insights", path: "/dashboard/admin/growth/insights" },
      ],
    },
  ];

  // Others nav items
  othersItems: NavItem[] = [
    {
      icon: `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 3.5C7.30558 3.5 3.5 7.30558 3.5 12C3.5 14.1526 4.3002 16.1184 5.61936 17.616C6.17279 15.3096 8.24852 13.5955 10.7246 13.5955H13.2746C15.7509 13.5955 17.8268 15.31 18.38 17.6167C19.6996 16.119 20.5 14.153 20.5 12C20.5 7.30558 16.6944 3.5 12 3.5ZM17.0246 18.8566V18.8455C17.0246 16.7744 15.3457 15.0955 13.2746 15.0955H10.7246C8.65354 15.0955 6.97461 16.7744 6.97461 18.8455V18.856C8.38223 19.8895 10.1198 20.5 12 20.5C13.8798 20.5 15.6171 19.8898 17.0246 18.8566ZM2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12ZM11.9991 7.25C10.8847 7.25 9.98126 8.15342 9.98126 9.26784C9.98126 10.3823 10.8847 11.2857 11.9991 11.2857C13.1135 11.2857 14.0169 10.3823 14.0169 9.26784C14.0169 8.15342 13.1135 7.25 11.9991 7.25ZM8.48126 9.26784C8.48126 7.32499 10.0563 5.75 11.9991 5.75C13.9419 5.75 15.5169 7.32499 15.5169 9.26784C15.5169 11.2107 13.9419 12.7857 11.9991 12.7857C10.0563 12.7857 8.48126 11.2107 8.48126 9.26784Z" fill="currentColor"></path></svg>`,
      name: "User Profile",
      path: "/dashboard/profile",
    }
  ];

  openSubmenu: string | null | number = null;
  subMenuHeights: { [key: string]: number } = {};
  @ViewChildren('subMenu') subMenuRefs!: QueryList<ElementRef>;

  readonly isExpanded$;
  readonly isMobileOpen$;
  readonly isHovered$;

  private subscription: Subscription = new Subscription();

  constructor(
    public sidebarService: SidebarService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.isExpanded$ = this.sidebarService.isExpanded$;
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
    this.isHovered$ = this.sidebarService.isHovered$;
  }

  ngOnInit() {
    // Subscribe to router events
    this.subscription.add(
      this.router.events.subscribe(event => {
        if (event instanceof NavigationEnd) {
          this.setActiveMenuFromRoute(this.router.url);
        }
      })
    );

    // Subscribe to combined observables to close submenus when all are false
    this.subscription.add(
      combineLatest([this.isExpanded$, this.isMobileOpen$, this.isHovered$]).subscribe(
        ([isExpanded, isMobileOpen, isHovered]) => {
          if (!isExpanded && !isMobileOpen && !isHovered) {
            // this.openSubmenu = null;
            // this.savedSubMenuHeights = { ...this.subMenuHeights };
            // this.subMenuHeights = {};
            this.cdr.detectChanges();
          } else {
            // Restore saved heights when reopening
            // this.subMenuHeights = { ...this.savedSubMenuHeights };
            // this.cdr.detectChanges();
          }
        }
      )
    );

    // Initial load
    this.setActiveMenuFromRoute(this.router.url);
  }

  ngOnDestroy() {
    // Clean up subscriptions
    this.subscription.unsubscribe();
  }

  isActive(path: string): boolean {
    return this.router.url === path;
  }

  toggleSubmenu(section: string, index: number) {
    const key = `${section}-${index}`;

    if (this.openSubmenu === key) {
      this.openSubmenu = null;
      this.subMenuHeights[key] = 0;
    } else {
      this.openSubmenu = key;

      setTimeout(() => {
        const el = document.getElementById(key);
        if (el) {
          this.subMenuHeights[key] = el.scrollHeight;
          this.cdr.detectChanges(); // Ensure UI updates
        }
      });
    }
  }

  onSidebarMouseEnter() {
    this.isExpanded$.subscribe(expanded => {
      if (!expanded) {
        this.sidebarService.setHovered(true);
      }
    }).unsubscribe();
  }

  private setActiveMenuFromRoute(currentUrl: string) {
    const menuGroups = [
      { items: this.navItems, prefix: 'main' },
      { items: this.othersItems, prefix: 'others' },
    ];

    menuGroups.forEach(group => {
      group.items.forEach((nav, i) => {
        if (nav.subItems) {
          nav.subItems.forEach(subItem => {
            const path = subItem.path;
            const isDynamic = !!path && path.includes('/:');
            const dynamicPrefix = isDynamic ? path.split('/:')[0] + '/' : undefined;
            const isMatch = (!!path && currentUrl === path) || (isDynamic && dynamicPrefix && currentUrl.startsWith(dynamicPrefix));
            if (isMatch) {
              const key = `${group.prefix}-${i}`;
              this.openSubmenu = key;

              setTimeout(() => {
                const el = document.getElementById(key);
                if (el) {
                  this.subMenuHeights[key] = el.scrollHeight;
                  this.cdr.detectChanges(); // Ensure UI updates
                }
              });
            }
          });
        }
      });
    });
  }

  onSubmenuClick() {
    this.isMobileOpen$.subscribe(isMobile => {
      if (isMobile) {
        this.sidebarService.setMobileOpen(false);
      }
    }).unsubscribe();
  }  

  
}
