import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { User } from '../../../../../core/models/user.model';
import * as UserActions from '../../../../../state/user/user.actions';
import * as UserSelectors from '../../../../../state/user/user.selectors';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './detail.component.html'
})
export class UserDetailComponent implements OnInit {
  user$: Observable<User | null>;
  loading$: Observable<boolean>;
  userId: string | null = null;

  constructor(
    private store: Store,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.user$ = this.store.select(UserSelectors.selectCurrentUser);
    this.loading$ = this.store.select(UserSelectors.selectUserLoading);
  }

  ngOnInit(): void {
    this.userId = this.route.snapshot.paramMap.get('id');
    if (this.userId) {
      this.store.dispatch(UserActions.loadUserById({ userId: this.userId }));
    }
  }

  goBack(): void {
    this.router.navigate(['/dashboard/users']);
  }

  getRoleBadgeClass(role?: string): string {
    switch (role?.toLowerCase()) {
      case 'admin':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'user':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'manager':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  }

  getStatusBadgeClass(isVerified?: boolean): string {
    return isVerified
      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
  }

  getStatusText(isVerified?: boolean): string {
    return isVerified ? 'Verified' : 'Unverified';
  }

  getAvatarUrl(user: User): string {
    if (typeof user.avatar === 'string') {
      return user.avatar;
    } else if (user.avatar && typeof user.avatar === 'object') {
      return user.avatar.url || user.avatar.localPath || '';
    }
    return '';
  }

  getInitials(user: User): string {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    } else if (user.fullName) {
      const names = user.fullName.split(' ');
      return names.length > 1
        ? `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase()
        : names[0][0].toUpperCase();
    } else if (user.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return 'U';
  }

  formatDate(date?: string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  }

  deleteUser(userId: string | undefined, username: string | undefined): void {
    if (!userId || !username) return;
    
    if (confirm(`Are you sure you want to delete user "${username}"?`)) {
      this.store.dispatch(UserActions.deleteUser({ userId }));
      setTimeout(() => {
        this.router.navigate(['/dashboard/users']);
      }, 1000);
    }
  }
}
