import { Routes } from '@angular/router';
import { EcommerceComponent } from './pages/dashboard/ecommerce/ecommerce.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { BlankComponent } from './pages/blank/blank.component';
import { NotFoundComponent } from './pages/other-page/not-found/not-found.component';
import { AppLayoutComponent } from './shared/layout/app-layout/app-layout.component';
import { SignInComponent } from './pages/auth-pages/sign-in/sign-in.component';
import { SignUpComponent } from './pages/auth-pages/sign-up/sign-up.component';
import { adminGuard } from './core/guard/admin.guard';
import { authGuard } from './core/guard/auth.guard';
import { guestGuard } from './core/guard/guest.guard';

export const routes: Routes = [
  {
    path:'dashboard',
    component:AppLayoutComponent,
    canActivate: [authGuard], 
    children:[
      {
        path: '',
        component: EcommerceComponent,
        pathMatch: 'full',
        title:
          'Grabora Ecommerce Dashboard | CRM ADMIN',
      },
      {
        path:'profile',
        component:ProfileComponent,
        canActivate: [adminGuard],
        title:'Grabora Profile Dashboard | CRM ADMIN'
      },
      {
        path:'blank',
        component:BlankComponent,
        title:'Grabora Blank Dashboard | CRM ADMIN'
      },
      {
        path:'categories',
        loadChildren: () => import('./pages/category/categories-routing.module').then(m => m.CategoriesRoutingModule),
        canActivate: [adminGuard],
        title:'Grabora Categories Dashboard | Manage categories efficiently.'
      },
      {
        path:'products',
        loadChildren: () => import('./pages/products/products-routing.module').then(m => m.ProductsRoutingModule),
        canActivate: [adminGuard],
        title:'Grabora Products Dashboard | Manage products efficiently.'
      },
      {
        path:'inventory',
        loadChildren: () => import('./pages/inventory/inventory-routing.module').then(m => m.InventoryRoutingModule),
        canActivate: [adminGuard],
        title:'Grabora Inventory Dashboard | Manage inventory efficiently.'
      },
      {
        path:'reservations',
        loadChildren: () => import('./pages/reservation/reservation-routing.module').then(m => m.ReservationRoutingModule),
        canActivate: [adminGuard],
        title:'Grabora Reservations Dashboard | Manage reservations efficiently.'
      },
      {
        path:'orders',
        loadChildren: () => import('./pages/order/order-routing.module').then(m => m.OrderRoutingModule),
        canActivate: [adminGuard],
        title:'Grabora Orders Dashboard | Manage orders efficiently.'
      },
      {
        path:'coupons',
        loadChildren: () => import('./pages/coupon/coupon-routing.module').then(m => m.CouponRoutingModule),
        canActivate: [adminGuard],
        title:'Grabora Coupons Dashboard | Manage coupons efficiently.'
      },
      {
        path:'users',
        loadChildren: () => import('./pages/users/users-routing.module').then(m => m.UsersRoutingModule),
        canActivate: [adminGuard],
        title:'Grabora Users Dashboard | Manage users efficiently.'
      },
      {
        path:'payments',
        loadChildren: () => import('./pages/payment/payment-routing.module').then(m => m.PaymentRoutingModule),
        canActivate: [adminGuard],
        title:'Grabora Payments Dashboard | Manage payment intents efficiently.'
      },
      {
        path:'refunds',
        loadChildren: () => import('./pages/dashboard/refunds/refund-routing.module').then(m => m.RefundRoutingModule),
        canActivate: [adminGuard],
        title:'Grabora Refunds Dashboard | Manage refunds efficiently.'
      },
      {
        path:'homepage',
        loadChildren: () => import('./shared/routes/homepage.routes').then(m => m.homepageRoutes),
        canActivate: [adminGuard],
        title:'Grabora Homepage Management | Manage banners and categories.'
      },
      {
        path:'questions',
        loadChildren: () => import('./shared/routes/question.routes').then(m => m.questionRoutes),
        canActivate: [adminGuard],
        title:'Grabora Questions Management | Manage customer questions.'
      },
      {
        path:'delivery',
        loadChildren: () => import('./pages/delivery/delivery.routes').then(m => m.DELIVERY_ROUTES),
        canActivate: [adminGuard],
        title:'Grabora Delivery Management | Manage shipments and deliveries.'
      },
      {
        path:'support',
        loadChildren: () => import('./shared/components/support/support.routes').then(m => m.SUPPORT_ROUTES),
        canActivate: [adminGuard],
        title:'Grabora Support Management | Manage customer support tickets.'
      },
      // Admin Seller Management Routes (Full Admin Panel - /api/v2/admin/sellers/*)
      {
        path:'admin',
        loadChildren: () => import('./shared/routes/admin.routes').then(m => m.ADMIN_ROUTES),
        canActivate: [adminGuard],
        title:'Grabora Admin | Seller Management Dashboard'
      },
      // Seller Admin Routes (Basic Admin - /api/v2/seller/admin/*)
      {
        path:'seller-admin',
        children: [
          {
            path: '',
            loadComponent: () => import('./pages/admin/seller-admin/seller-admin-list/seller-admin-list.component').then(m => m.SellerAdminListComponent),
            title: 'Seller Admin | Dashboard'
          },
          {
            path: ':id',
            loadComponent: () => import('./pages/admin/seller-admin/seller-admin-detail/seller-admin-detail.component').then(m => m.SellerAdminDetailComponent),
            title: 'Seller Details | Admin'
          }
        ],
        canActivate: [adminGuard],
        title:'Grabora Seller Admin | Basic Admin Operations'
      }
    ]
  },
  {
    path:'payment/checkout',
    component:AppLayoutComponent,
    canActivate: [authGuard],
    children:[
      {
        path:'',
        loadComponent: () => import('./shared/components/payment-intent/pages/checkout/checkout.component').then(m => m.PaymentCheckoutComponent),
        title:'Payment Checkout | Complete your secure payment.'
      }
    ]
  },
  // auth pages
  {
    path:'',
    redirectTo:'signin',
    pathMatch:'full'
  },
  {
    path:'signin',
    component:SignInComponent,
    canActivate: [guestGuard],
    title:'Grabora Sign In Dashboard | CRM ADMIN'
  },
  {
    path:'signup',
    component:SignUpComponent,
    canActivate: [guestGuard],
    title:'Grabora Sign Up Dashboard | CRM ADMIN'
  },
  {
    path:'forgot-password',
    loadComponent: () => import('./pages/auth-pages/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent),
    title:'Grabora Forgot Password Dashboard | CRM ADMIN'
  },
  {
    path:'reset-password',
    loadComponent: () => import('./pages/auth-pages/reset-forgot-password/reset-forgot-password.component').then(m => m.ResetForgotPasswordComponent),
    title:'Grabora Reset Forgot Password Dashboard | CRM ADMIN'
  },
  {
    path:'verify-email',
    loadComponent: () => import('./pages/auth-pages/verify-email/verify-email.component').then(m => m.VerifyEmailComponent),
    title:'Grabora Verify Email Dashboard | CRM ADMIN'
  },
  {
    path:'auth/callback/:provider',
    loadComponent: () => import('./pages/auth-pages/oauth-callback/oauth-callback.component').then(m => m.OAuthCallbackComponent),
    title:'OAuth Callback | Completing authentication...'
  },
  {
    path:'auth/callback',
    loadComponent: () => import('./pages/auth-pages/oauth-callback/oauth-callback.component').then(m => m.OAuthCallbackComponent),
    title:'OAuth Callback | Completing authentication...'
  },
  // error pages
  {
    path:'**',
    component:NotFoundComponent,
    title:'Grabora NotFound Dashboard | CRM ADMIN'
  },
];
