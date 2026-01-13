import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { User } from '../../../../../core/models/user.model';
import { AuthService } from '../../../../../core/services/auth.service';
import { ImageCompressionService } from '../../../../../core/services/image-compression.service';
import * as UserActions from '../../../../../state/user/user.actions';
import * as UserSelectors from '../../../../../state/user/user.selectors';

@Component({
  selector: 'app-add-user',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add.component.html'
})
export class AddUserComponent implements OnInit {
  userForm: FormGroup;
  loading$: Observable<boolean>;
  error$: Observable<any>;
  isEditMode = false;
  userId: string | null = null;
  
  // Avatar upload
  selectedFile: File | null = null;
  avatarPreview: string | null = null;
  currentAvatarUrl: string | null = null;
  isUploadingAvatar = false;
  uploadProgress = 0;

  constructor(
    private fb: FormBuilder,
    private store: Store,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private imageCompressionService: ImageCompressionService
  ) {
    this.loading$ = this.store.select(UserSelectors.selectUserLoading);
    this.error$ = this.store.select(UserSelectors.selectUserError);

    this.userForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      firstName: [''],
      lastName: [''],
      fullName: [''],
      role: ['user', Validators.required],
      phone: [''],
      bio: [''],
      location: ['']
    });
  }

  ngOnInit(): void {
    this.userId = this.route.snapshot.paramMap.get('id');
    
    if (this.userId) {
      this.isEditMode = true;
      this.userForm.get('password')?.clearValidators();
      this.userForm.get('password')?.updateValueAndValidity();
      
      this.store.dispatch(UserActions.loadUserById({ userId: this.userId }));

      // Subscribe to current user and patch form when data arrives
      this.store.select(UserSelectors.selectCurrentUser).subscribe((user) => {
        if (user && user._id === this.userId) {
          this.userForm.patchValue({
            username: user.username || '',
            email: user.email || '',
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            fullName: user.fullName || '',
            role: user.role || 'user',
            phone: user.phone || '',
            bio: user.bio || '',
            location: user.location || ''
          });
          
          // Set current avatar
          if (user.avatar) {
            if (typeof user.avatar === 'string') {
              this.currentAvatarUrl = user.avatar;
            } else if (user.avatar.url) {
              this.currentAvatarUrl = user.avatar.url;
            }
          }
        }
      });
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Validate file
      const validation = this.imageCompressionService.validateImageFile(file, 10);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }
      
      this.isUploadingAvatar = true;
      
      // Compress and preview image using service
      this.imageCompressionService.compressImage(file, {
        maxWidth: 1024,
        maxHeight: 1024,
        quality: 0.85,
        maxSizeMB: 10
      }).then(async (result) => {
        this.selectedFile = result.file;
        this.avatarPreview = await this.imageCompressionService.createPreview(result.file);
        this.isUploadingAvatar = false;
      }).catch(error => {
        alert(error.message || 'Failed to process image. Please try again.');
        this.isUploadingAvatar = false;
      });
    }
  }

  removeAvatar(): void {
    this.selectedFile = null;
    this.avatarPreview = null;
    const fileInput = document.getElementById('avatar-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  getAvatarDisplay(): string {
    if (this.avatarPreview) {
      return this.avatarPreview;
    }
    if (this.currentAvatarUrl) {
      return this.currentAvatarUrl;
    }
    return '';
  }

  getInitials(): string {
    const firstName = this.userForm.get('firstName')?.value;
    const lastName = this.userForm.get('lastName')?.value;
    const username = this.userForm.get('username')?.value;
    
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    } else if (username) {
      return username.substring(0, 2).toUpperCase();
    }
    return 'U';
  }

  onSubmit(): void {
    if (this.userForm.valid) {
      const formValue = this.userForm.value;
      
      // If there's a selected file, upload with FormData
      if (this.selectedFile) {
        this.saveUserWithAvatar(formValue);
      } else {
        this.saveUser(formValue);
      }
    } else {
      Object.keys(this.userForm.controls).forEach(key => {
        const control = this.userForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
        }
      });
    }
  }

  private saveUserWithAvatar(formValue: any): void {
    this.isUploadingAvatar = true;
    this.uploadProgress = 0;
    
    const formData = new FormData();
    
    // Append avatar file
    if (this.selectedFile) {
      formData.append('avatar', this.selectedFile);
    }
    
    // Append user data
    formData.append('username', formValue.username);
    formData.append('email', formValue.email);
    if (formValue.firstName) formData.append('firstName', formValue.firstName);
    if (formValue.lastName) formData.append('lastName', formValue.lastName);
    if (formValue.fullName) {
      formData.append('fullName', formValue.fullName);
    } else if (formValue.firstName || formValue.lastName) {
      formData.append('fullName', `${formValue.firstName || ''} ${formValue.lastName || ''}`.trim());
    }
    formData.append('role', formValue.role);
    if (formValue.phone) formData.append('phone', formValue.phone);
    if (formValue.bio) formData.append('bio', formValue.bio);
    if (formValue.location) formData.append('location', formValue.location);
    
    if (this.isEditMode && this.userId) {
      // Update user with avatar
      this.uploadProgress = 50;
      this.authService.uploadAvatar(this.userId, formData).subscribe({
        next: (response) => {
          this.uploadProgress = 100;
          this.isUploadingAvatar = false;
          setTimeout(() => {
            this.router.navigate(['/dashboard/users']);
          }, 500);
        },
        error: () => {
          this.isUploadingAvatar = false;
          this.uploadProgress = 0;
          alert('Failed to update user. Please try again.');
        }
      });
    } else {
      // Create new user with avatar
      if (formValue.password) {
        formData.append('password', formValue.password);
      }
      
      this.uploadProgress = 50;
      this.authService.createUserWithAvatar(formData).subscribe({
        next: (response) => {
          this.uploadProgress = 100;
          this.isUploadingAvatar = false;
          setTimeout(() => {
            this.router.navigate(['/dashboard/users']);
          }, 500);
        },
        error: () => {
          this.isUploadingAvatar = false;
          this.uploadProgress = 0;
          alert('Failed to create user. Please try again.');
        }
      });
    }
  }

  private saveUser(formValue: any): void {
    const userData: User = {
      username: formValue.username,
      email: formValue.email,
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      fullName: formValue.fullName || `${formValue.firstName} ${formValue.lastName}`.trim(),
      role: formValue.role,
      phone: formValue.phone,
      bio: formValue.bio,
      location: formValue.location
    };

    if (!this.isEditMode && formValue.password) {
      userData.password = formValue.password;
    }

    if (this.isEditMode && this.userId) {
      this.store.dispatch(UserActions.updateUser({ userId: this.userId, user: userData }));
    } else {
      this.store.dispatch(UserActions.createUser({ user: userData }));
    }

    // Navigate back after a short delay to allow the action to complete
    setTimeout(() => {
      this.router.navigate(['/dashboard/users']);
    }, 1000);
  }

  cancel(): void {
    this.router.navigate(['/dashboard/users']);
  }

  get username() { return this.userForm.get('username'); }
  get email() { return this.userForm.get('email'); }
  get password() { return this.userForm.get('password'); }
  get firstName() { return this.userForm.get('firstName'); }
  get lastName() { return this.userForm.get('lastName'); }
  get role() { return this.userForm.get('role'); }
}
