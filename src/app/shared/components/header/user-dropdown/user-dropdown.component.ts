import { Component } from '@angular/core';
import { DropdownComponent } from '../../ui/dropdown/dropdown.component';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DropdownItemTwoComponent } from '../../ui/dropdown/dropdown-item/dropdown-item.component-two';
import { logoutUser, loadCurrentUserProfile } from '../../../../state/auth/auth.actions';
import { Store } from '@ngrx/store';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { selectCurrentUser } from '../../../../state/auth/auth.selectors';
import { User } from '../../../../core/models/user.model';
import { NgOptimizedImage } from '@angular/common'
@Component({
  selector: 'app-user-dropdown',
  templateUrl: './user-dropdown.component.html',
  imports:[CommonModule,RouterModule,DropdownComponent,DropdownItemTwoComponent,NgOptimizedImage]
})
export class UserDropdownComponent {
  isOpen = false;
  private store: Store = inject(Store);
  user$: Observable<User | null> = this.store.select(selectCurrentUser as any);
  toggleDropdown() {
    this.isOpen = !this.isOpen;
  }

  ngOnInit() { 
    this.store.dispatch(loadCurrentUserProfile());
    
  }

  closeDropdown() {
    this.isOpen = false;
  }

  navigateToProfile() {
    this.closeDropdown();
  }

  logout() {
    this.store.dispatch(logoutUser());
    this.closeDropdown();
  }
}