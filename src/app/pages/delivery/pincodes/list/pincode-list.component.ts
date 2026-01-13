import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { DeliveryService } from '../../../../core/services/delivery.service';
import { Pincode, PincodeZone, PincodeRequest } from '../../../../core/models/delivery.model';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of, catchError } from 'rxjs';

// India Post API Response interface
interface PostOffice {
  Name: string;
  District: string;
  State: string;
  Region: string;
  Division: string;
  Circle: string;
}

interface PincodeApiResponse {
  Status: string;
  PostOffice: PostOffice[] | null;
}

@Component({
  selector: 'app-pincode-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './pincode-list.component.html',
})
export class PincodeListComponent implements OnInit {
  private deliveryService = inject(DeliveryService);
  private http = inject(HttpClient);

  // State
  loading = signal(false);
  error = signal<string | null>(null);
  pincodes = signal<Pincode[]>([]);
  
  // Pagination
  currentPage = signal(1);
  itemsPerPage = 20;
  totalItems = signal(0);
  totalPages = computed(() => Math.ceil(this.totalItems() / this.itemsPerPage));

  // Filters
  searchQuery = signal('');
  zoneFilter = signal<PincodeZone | ''>('');
  serviceableFilter = signal<'all' | 'yes' | 'no'>('all');

  // Modals
  showAddModal = signal(false);
  showBulkModal = signal(false);
  
  // Form data - using individual signals
  formPincode = signal('');
  formCity = signal('');
  formState = signal('');
  formZone = signal<PincodeZone>('west');
  formDeliveryDays = signal(3);
  formShippingCharges = signal(49);
  formFreeShippingAbove = signal(499);
  formIsServiceable = signal(true);
  formCodAvailable = signal(true);
  formPrepaidAvailable = signal(true);
  
  // Pincode lookup
  pincodeLookupLoading = signal(false);
  pincodeLookupError = signal<string | null>(null);
  private pincodeSearch$ = new Subject<string>();

  // Actions
  processingAction = signal<Set<string>>(new Set());
  actionSuccess = signal<string | null>(null);
  actionError = signal<string | null>(null);

  // Bulk upload
  bulkFile = signal<File | null>(null);
  bulkUploading = signal(false);

  zones: { value: PincodeZone | ''; label: string }[] = [
    { value: '', label: 'All Zones' },
    { value: 'north', label: 'North' },
    { value: 'south', label: 'South' },
    { value: 'east', label: 'East' },
    { value: 'west', label: 'West' },
    { value: 'central', label: 'Central' },
    { value: 'local', label: 'Local' },
    { value: 'metro', label: 'Metro' },
    { value: 'roi', label: 'ROI (Rest of India)' },
    { value: 'special', label: 'Special' }
  ];

  Math = Math;

  ngOnInit(): void {
    this.loadPincodes();
    this.setupPincodeLookup();
  }

  private setupPincodeLookup(): void {
    this.pincodeSearch$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      switchMap(pincode => {
        if (!pincode || pincode.length !== 6 || !/^\d{6}$/.test(pincode)) {
          return of(null);
        }
        this.pincodeLookupLoading.set(true);
        this.pincodeLookupError.set(null);
        // Use India Post API to fetch pincode details (proxied to avoid CORS)
        return this.http.get<PincodeApiResponse[]>(`/api/pincode/pincode/${pincode}`).pipe(
          catchError(() => {
            this.pincodeLookupError.set('Failed to fetch pincode details');
            return of(null);
          })
        );
      })
    ).subscribe(response => {
      this.pincodeLookupLoading.set(false);
      if (response && response[0]?.Status === 'Success' && response[0]?.PostOffice?.length) {
        const postOffice = response[0].PostOffice[0];
        this.formCity.set(postOffice.District || postOffice.Name);
        this.formState.set(postOffice.State);
        // Auto-detect zone based on region/state
        this.formZone.set(this.detectZone(postOffice.State, postOffice.Region));
        this.pincodeLookupError.set(null);
      } else if (response) {
        this.pincodeLookupError.set('Pincode not found');
      }
    });
  }

  private detectZone(state: string, region: string): PincodeZone {
    const stateUpper = state?.toUpperCase() || '';
    const regionUpper = region?.toUpperCase() || '';
    
    // North zone states
    const northStates = ['DELHI', 'HARYANA', 'HIMACHAL PRADESH', 'JAMMU AND KASHMIR', 'LADAKH', 'PUNJAB', 'UTTARAKHAND', 'UTTAR PRADESH', 'CHANDIGARH'];
    // South zone states
    const southStates = ['ANDHRA PRADESH', 'KARNATAKA', 'KERALA', 'TAMIL NADU', 'TELANGANA', 'PUDUCHERRY', 'LAKSHADWEEP', 'ANDAMAN AND NICOBAR ISLANDS'];
    // East zone states
    const eastStates = ['BIHAR', 'JHARKHAND', 'ODISHA', 'WEST BENGAL', 'SIKKIM', 'ASSAM', 'ARUNACHAL PRADESH', 'MANIPUR', 'MEGHALAYA', 'MIZORAM', 'NAGALAND', 'TRIPURA'];
    // West zone states
    const westStates = ['GUJARAT', 'MAHARASHTRA', 'GOA', 'RAJASTHAN', 'DADRA AND NAGAR HAVELI', 'DAMAN AND DIU'];
    // Central zone states
    const centralStates = ['MADHYA PRADESH', 'CHHATTISGARH'];
    // Metro cities
    const metroRegions = ['MUMBAI', 'DELHI', 'KOLKATA', 'CHENNAI', 'BANGALORE', 'BENGALURU', 'HYDERABAD', 'AHMEDABAD', 'PUNE'];

    // Check if it's a metro area
    if (metroRegions.some(metro => stateUpper.includes(metro) || regionUpper.includes(metro))) {
      return 'metro';
    }
    
    if (northStates.some(s => stateUpper.includes(s))) return 'north';
    if (southStates.some(s => stateUpper.includes(s))) return 'south';
    if (eastStates.some(s => stateUpper.includes(s))) return 'east';
    if (westStates.some(s => stateUpper.includes(s))) return 'west';
    if (centralStates.some(s => stateUpper.includes(s))) return 'central';
    
    return 'roi'; // Rest of India as default
  }

  onPincodeInput(pincode: string): void {
    this.formPincode.set(pincode);
    if (pincode.length === 6 && /^\d{6}$/.test(pincode)) {
      this.pincodeSearch$.next(pincode);
    }
  }

  loadPincodes(): void {
    this.loading.set(true);
    this.error.set(null);

    const params: any = {
      page: this.currentPage(),
      limit: this.itemsPerPage
    };

    if (this.searchQuery()) {
      params.search = this.searchQuery();
    }

    if (this.zoneFilter()) {
      params.zone = this.zoneFilter();
    }

    if (this.serviceableFilter() !== 'all') {
      params.isServiceable = this.serviceableFilter() === 'yes';
    }

    this.deliveryService.getPincodes(params).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.pincodes.set(response.pincodes || []);
        this.totalItems.set(response.pagination?.total || response.pincodes?.length || 0);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Failed to load pincodes');
      }
    });
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadPincodes();
  }

  onZoneChange(zone: PincodeZone | ''): void {
    this.zoneFilter.set(zone);
    this.currentPage.set(1);
    this.loadPincodes();
  }

  onServiceableChange(value: 'all' | 'yes' | 'no'): void {
    this.serviceableFilter.set(value);
    this.currentPage.set(1);
    this.loadPincodes();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadPincodes();
    }
  }

  getPageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    
    let start = Math.max(1, current - 2);
    let end = Math.min(total, start + 4);
    
    if (end - start < 4) {
      start = Math.max(1, end - 4);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  openAddModal(pincode?: Pincode): void {
    if (pincode) {
      this.formPincode.set(pincode.pincode);
      this.formCity.set(pincode.city || '');
      this.formState.set(pincode.state || '');
      this.formZone.set(pincode.zone || 'west');
      this.formIsServiceable.set(pincode.isServiceable);
      this.formCodAvailable.set(pincode.codAvailable ?? true);
      this.formPrepaidAvailable.set(pincode.prepaidAvailable ?? true);
      this.formDeliveryDays.set(pincode.deliveryDays ?? 3);
      this.formShippingCharges.set(pincode.shippingCharges ?? 49);
      this.formFreeShippingAbove.set(pincode.freeShippingAbove ?? 499);
    } else {
      this.formPincode.set('');
      this.formCity.set('');
      this.formState.set('');
      this.formZone.set('west');
      this.formIsServiceable.set(true);
      this.formCodAvailable.set(true);
      this.formPrepaidAvailable.set(true);
      this.formDeliveryDays.set(3);
      this.formShippingCharges.set(49);
      this.formFreeShippingAbove.set(499);
    }
    this.showAddModal.set(true);
  }

  savePincode(): void {
    const pincode = this.formPincode();
    const city = this.formCity();
    const state = this.formState();
    
    if (!pincode || !/^\d{6}$/.test(pincode)) {
      this.actionError.set('Please enter a valid 6-digit pincode');
      return;
    }

    if (!city.trim()) {
      this.actionError.set('City is required');
      return;
    }

    if (!state.trim()) {
      this.actionError.set('State is required');
      return;
    }

    const data: PincodeRequest = {
      pincode: pincode,
      city: city.trim(),
      state: state.trim(),
      zone: this.formZone(),
      isServiceable: this.formIsServiceable(),
      codAvailable: this.formCodAvailable(),
      deliveryDays: this.formDeliveryDays(),
      shippingCharges: this.formShippingCharges(),
      freeShippingAbove: this.formFreeShippingAbove()
    };

    this.setProcessing('save', true);
    this.actionError.set(null);

    this.deliveryService.addOrUpdatePincode(data).subscribe({
      next: () => {
        this.setProcessing('save', false);
        this.showAddModal.set(false);
        this.actionSuccess.set('Pincode saved successfully');
        this.loadPincodes();
        setTimeout(() => this.actionSuccess.set(null), 3000);
      },
      error: (err) => {
        this.setProcessing('save', false);
        this.actionError.set(err.error?.message || 'Failed to save pincode');
      }
    });
  }

  // Bulk upload
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.bulkFile.set(input.files[0]);
    }
  }

  uploadBulkFile(): void {
    const file = this.bulkFile();
    if (!file) {
      this.actionError.set('Please select a CSV file');
      return;
    }

    this.bulkUploading.set(true);
    this.actionError.set(null);

    // Parse CSV file and convert to bulk request
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n');
      const pincodes: PincodeRequest[] = [];

      // Skip header row
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const parts = line.split(',');
        if (parts.length >= 2) {
          pincodes.push({
            pincode: parts[0].trim(),
            zone: (parts[1]?.trim() as PincodeZone) || 'local',
            isServiceable: parts[2]?.trim().toLowerCase() === 'true',
            codAvailable: parts[3]?.trim().toLowerCase() !== 'false',
            prepaidAvailable: parts[4]?.trim().toLowerCase() !== 'false',
            deliveryDays: parseInt(parts[5]?.trim()) || 3
          });
        }
      }

      if (pincodes.length === 0) {
        this.bulkUploading.set(false);
        this.actionError.set('No valid pincodes found in the file');
        return;
      }

      this.deliveryService.bulkUploadPincodes({ pincodes }).subscribe({
        next: (response) => {
          this.bulkUploading.set(false);
          this.showBulkModal.set(false);
          this.bulkFile.set(null);
          const msg = `Uploaded ${response.inserted} pincodes, modified ${response.modified}`;
          this.actionSuccess.set(msg);
          this.loadPincodes();
          setTimeout(() => this.actionSuccess.set(null), 5000);
        },
        error: (err) => {
          this.bulkUploading.set(false);
          this.actionError.set(err.error?.message || 'Failed to upload file');
        }
      });
    };

    reader.readAsText(file);
  }

  // Helpers
  private setProcessing(key: string, value: boolean): void {
    const current = new Set(this.processingAction());
    if (value) {
      current.add(key);
    } else {
      current.delete(key);
    }
    this.processingAction.set(current);
  }

  isProcessing(key: string): boolean {
    return this.processingAction().has(key);
  }

  deletePincode(pincodeData: Pincode): void {
    if (!pincodeData.pincode) {
      this.actionError.set('Cannot delete pincode: Pincode not found');
      return;
    }

    if (!confirm(`Are you sure you want to delete pincode ${pincodeData.pincode}?`)) {
      return;
    }

    const key = `delete-${pincodeData.pincode}`;
    this.setProcessing(key, true);
    this.actionError.set(null);

    this.deliveryService.deletePincode(pincodeData.pincode).subscribe({
      next: () => {
        this.setProcessing(key, false);
        this.actionSuccess.set(`Pincode ${pincodeData.pincode} deleted successfully`);
        this.loadPincodes();
        setTimeout(() => this.actionSuccess.set(null), 3000);
      },
      error: (err) => {
        this.setProcessing(key, false);
        this.actionError.set(err.error?.message || 'Failed to delete pincode');
      }
    });
  }

  getZoneColor(zone?: PincodeZone): { bg: string; text: string } {
    if (!zone) return { bg: 'bg-gray-100', text: 'text-gray-800' };
    
    const colors: Record<PincodeZone, { bg: string; text: string }> = {
      north: { bg: 'bg-sky-100 dark:bg-sky-900/30', text: 'text-sky-800 dark:text-sky-300' },
      south: { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-800 dark:text-orange-300' },
      east: { bg: 'bg-teal-100 dark:bg-teal-900/30', text: 'text-teal-800 dark:text-teal-300' },
      west: { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-800 dark:text-indigo-300' },
      central: { bg: 'bg-pink-100 dark:bg-pink-900/30', text: 'text-pink-800 dark:text-pink-300' },
      local: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-800 dark:text-green-300' },
      zonal: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-800 dark:text-blue-300' },
      metro: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-800 dark:text-purple-300' },
      roi: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-800 dark:text-amber-300' },
      special: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-800 dark:text-red-300' }
    };
    return colors[zone] || { bg: 'bg-gray-100', text: 'text-gray-800' };
  }

  formatZone(zone?: PincodeZone): string {
    if (!zone) return '-';
    const labels: Record<PincodeZone, string> = {
      north: 'North',
      south: 'South',
      east: 'East',
      west: 'West',
      central: 'Central',
      local: 'Local',
      zonal: 'Zonal',
      metro: 'Metro',
      roi: 'ROI',
      special: 'Special'
    };
    return labels[zone] || zone;
  }
}
