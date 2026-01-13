import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { User } from '../../../../../core/models/user.model';
import * as UserActions from '../../../../../state/user/user.actions';
import * as UserSelectors from '../../../../../state/user/user.selectors';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './list.component.html'
})
export class UserListComponent implements OnInit, OnDestroy {
  users$: Observable<User[]>;
  loading$: Observable<boolean>;
  error$: Observable<any>;

  // Search and filters
  searchQuery = '';
  filterRole = 'all';
  filterStatus = 'all';

  // Data arrays
  allUsers: User[] = [];
  filteredUsers: User[] = [];
  paginatedUsers: User[] = [];

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  Math = Math;

  // Subscription management
  private destroy$ = new Subject<void>();
  private usersLoaded = false;

  constructor(private store: Store) {
    this.users$ = this.store.select(UserSelectors.selectAllUsers);
    this.loading$ = this.store.select(UserSelectors.selectUserLoading);
    this.error$ = this.store.select(UserSelectors.selectUserError);
  }

  ngOnInit(): void {
    // Only dispatch once
    if (!this.usersLoaded) {
      this.usersLoaded = true;
      this.store.dispatch(UserActions.loadUsers());
    }

    // Subscribe with takeUntil to prevent memory leaks
    this.users$.pipe(takeUntil(this.destroy$)).subscribe((users) => {
      this.allUsers = users || [];
      this.applyFilters();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.filterRole = 'all';
    this.filterStatus = 'all';
    this.currentPage = 1;
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.allUsers];

    // Apply search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (user) =>
          user.username?.toLowerCase().includes(query) ||
          user.email?.toLowerCase().includes(query) ||
          user.fullName?.toLowerCase().includes(query) ||
          user.firstName?.toLowerCase().includes(query) ||
          user.lastName?.toLowerCase().includes(query)
      );
    }

    // Apply role filter
    if (this.filterRole !== 'all') {
      filtered = filtered.filter((user) => user.role === this.filterRole);
    }

    // Apply status filter
    if (this.filterStatus !== 'all') {
      if (this.filterStatus === 'verified') {
        filtered = filtered.filter((user) => user.isEmailVerified === true);
      } else if (this.filterStatus === 'unverified') {
        filtered = filtered.filter((user) => user.isEmailVerified !== true);
      }
    }

    this.filteredUsers = filtered;
    this.totalItems = filtered.length;
    this.paginateUsers();
  }

  paginateUsers(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedUsers = this.filteredUsers.slice(startIndex, endIndex);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.paginateUsers();
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.paginateUsers();
  }

  getPageNumbers(): number[] {
    const totalPages = Math.ceil(this.totalItems / this.pageSize);
    const pages: number[] = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (this.currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push(-1);
        pages.push(totalPages);
      } else if (this.currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push(-1);
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push(-1);
        for (let i = this.currentPage - 1; i <= this.currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push(-1);
        pages.push(totalPages);
      }
    }

    return pages;
  }

  hasActiveFilters(): boolean {
    return (
      this.searchQuery.trim() !== '' ||
      this.filterRole !== 'all' ||
      this.filterStatus !== 'all'
    );
  }

  deleteUser(userId: string, username: string): void {
    if (confirm(`Are you sure you want to delete user "${username}"?`)) {
      this.store.dispatch(UserActions.deleteUser({ userId }));
    }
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
    return new Date(date).toLocaleDateString();
  }
}
