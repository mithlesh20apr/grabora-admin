import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { Ticket, TicketReply, SupportTeamMember } from '../../../../../core/models/support.model';
import { SupportService } from '../../../../../core/services/support.service';
import { ToastrService } from 'ngx-toastr';
import * as SupportActions from '../../../../../state/support/support.actions';
import * as SupportSelectors from '../../../../../state/support/support.selectors';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, TitleCasePipe],
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.css']
})
export class TicketDetailComponent implements OnInit, OnDestroy {
  ticket: Ticket | null = null;
  loading = true;
  replying = false;
  updatingStatus = false;
  updatingPriority = false;
  assigning = false;
  
  replyForm!: FormGroup;
  
  statusOptions = [
    { value: 'open', label: 'Open' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'waiting_customer', label: 'Waiting Customer' },
    { value: 'waiting_admin', label: 'Waiting Admin' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'closed', label: 'Closed' }
  ];
  
  priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' }
  ];
  
  selectedStatus = '';
  selectedPriority = '';
  showStatusDropdown = false;
  showPriorityDropdown = false;
  showAssignModal = false;
  assigningTicket = false;
  autoAssigning = false;
  
  // Team members for assignment
  teamMembers: SupportTeamMember[] = [];
  loadingTeam = false;
  selectedAgentId = '';
  
  private destroy$ = new Subject<void>();
  private toastr = inject(ToastrService);
  
  constructor(
    private store: Store,
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private supportService: SupportService
  ) {
    this.initForm();
  }
  
  ngOnInit(): void {
    const ticketId = this.route.snapshot.paramMap.get('id');
    if (ticketId) {
      this.loadTicket(ticketId);
    }
    
    this.store.select(SupportSelectors.selectCurrentTicket)
      .pipe(takeUntil(this.destroy$))
      .subscribe((ticket: Ticket | null) => {
        this.ticket = ticket;
        if (ticket) {
          this.selectedStatus = ticket.status;
          this.selectedPriority = ticket.priority;
        }
        this.loading = false;
      });
      
    this.store.select(SupportSelectors.selectCurrentTicketLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading: boolean) => this.loading = loading);
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  initForm(): void {
    this.replyForm = this.fb.group({
      message: ['', [Validators.required, Validators.minLength(10)]],
      isInternal: [false]
    });
  }
  
  loadTicket(id: string): void {
    this.store.dispatch(SupportActions.loadTicketById({ id }));
  }
  
  onSubmitReply(): void {
    if (this.replyForm.invalid || !this.ticket) return;
    
    this.replying = true;
    const { message, isInternal } = this.replyForm.value;
    
    this.store.dispatch(SupportActions.replyToTicket({
      ticketId: this.ticket._id,
      payload: { message }
    }));
    
    // Reset form after dispatch
    setTimeout(() => {
      this.replyForm.reset({ message: '', isInternal: false });
      this.replying = false;
    }, 1000);
  }
  
  updateStatus(status: string): void {
    if (!this.ticket) {
      this.toastr.error('No ticket loaded', 'Error');
      return;
    }
    
    if (status === this.ticket.status) {
      this.toastr.info('Ticket already has this status', 'Info');
      this.showStatusDropdown = false;
      return;
    }
    
    this.updatingStatus = true;
    const statusLabel = this.statusOptions.find(s => s.value === status)?.label || status;
    this.toastr.info(`Updating status to ${statusLabel}...`, 'Processing');
    
    this.store.dispatch(SupportActions.updateTicketStatus({
      ticketId: this.ticket._id,
      payload: { status: status as any }
    }));
    
    setTimeout(() => {
      this.updatingStatus = false;
      this.showStatusDropdown = false;
      this.toastr.success(`Status updated to ${statusLabel}`, 'Success');
    }, 500);
  }
  
  updatePriority(priority: string): void {
    if (!this.ticket) {
      this.toastr.error('No ticket loaded', 'Error');
      return;
    }
    
    if (priority === this.ticket.priority) {
      this.toastr.info('Ticket already has this priority', 'Info');
      this.showPriorityDropdown = false;
      return;
    }
    
    this.updatingPriority = true;
    const priorityLabel = this.priorityOptions.find(p => p.value === priority)?.label || priority;
    this.toastr.info(`Updating priority to ${priorityLabel}...`, 'Processing');
    
    this.store.dispatch(SupportActions.updateTicketPriority({
      ticketId: this.ticket._id,
      payload: { priority: priority as any }
    }));
    
    setTimeout(() => {
      this.updatingPriority = false;
      this.showPriorityDropdown = false;
      this.toastr.success(`Priority updated to ${priorityLabel}`, 'Success');
    }, 500);
  }
  
  onAssignToTeam(): void {
    if (!this.ticket) {
      this.toastr.error('No ticket loaded', 'Error');
      return;
    }
    
    this.showAssignModal = true;
    this.loadTeamMembers();
  }
  
  loadTeamMembers(): void {
    this.loadingTeam = true;
    this.supportService.getTeamMembers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (members) => {
          this.teamMembers = members;
          this.loadingTeam = false;
        },
        error: (error) => {
          this.toastr.error('Failed to load team members', 'Error');
          this.loadingTeam = false;
        }
      });
  }
  
  closeAssignModal(): void {
    this.showAssignModal = false;
    this.selectedAgentId = '';
  }
  
  assignToAgent(agentId: string): void {
    if (!this.ticket) {
      this.toastr.error('No ticket loaded', 'Error');
      return;
    }
    
    const agent = this.teamMembers.find(m => m._id === agentId);
    if (!agent) {
      this.toastr.error('Agent not found', 'Error');
      return;
    }
    
    this.assigningTicket = true;
    this.toastr.info(`Assigning to ${agent.fullName}...`, 'Processing');
    
    this.supportService.assignTicket(this.ticket._id, { assignedTo: agentId })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedTicket) => {
          this.ticket = updatedTicket;
          this.assigningTicket = false;
          this.showAssignModal = false;
          this.selectedAgentId = '';
          this.toastr.success(`Ticket assigned to ${agent.fullName}`, 'Success');
        },
        error: (error) => {
          this.assigningTicket = false;
          this.toastr.error('Failed to assign ticket', 'Error');
        }
      });
  }
  
  autoAssign(): void {
    if (!this.ticket) {
      this.toastr.error('No ticket loaded', 'Error');
      return;
    }
    
    this.autoAssigning = true;
    this.toastr.info('Auto-assigning ticket...', 'Processing');
    
    this.supportService.autoAssignTicket(this.ticket._id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.autoAssigning = false;
          this.showAssignModal = false;
          this.toastr.success(`Ticket auto-assigned to ${response.assignedTo.firstName} ${response.assignedTo.lastName}`, 'Success');
          // Reload ticket to get updated assignee
          this.loadTicket(this.ticket!._id);
        },
        error: (error) => {
          this.autoAssigning = false;
          this.toastr.error('Failed to auto-assign ticket', 'Error');
        }
      });
  }
  
  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      open: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      in_progress: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      waiting_customer: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      waiting_admin: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
      resolved: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      closed: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
    };
    return colors[status] || colors['open'];
  }
  
  getPriorityColor(priority: string): string {
    const colors: Record<string, string> = {
      low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
      medium: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
      high: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
      urgent: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
    };
    return colors[priority] || colors['medium'];
  }
  
  getPriorityIcon(priority: string): string {
    const icons: Record<string, string> = {
      low: '⬇️',
      medium: '➡️',
      high: '⬆️',
      urgent: '🔥'
    };
    return icons[priority] || '➡️';
  }
  
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  formatTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return this.formatDate(dateString);
  }
  
  isAdminReply(reply: TicketReply): boolean {
    return reply.isAdminReply || reply.author?.role === 'admin';
  }
  
  goBack(): void {
    this.router.navigate(['/dashboard/support/tickets']);
  }
  
  trackByReply(index: number, reply: TicketReply): string {
    return reply._id;
  }
}
