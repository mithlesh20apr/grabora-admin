import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { QuestionService } from '../../../../../core/services/question.service';
import { Question, Answer } from '../../../../../core/models/question.model';
import { ToastService } from '../../../../services/toast.service';
import { ModalService } from '../../../../services/modal.service';

@Component({
  selector: 'app-question-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './list.component.html'
})
export class QuestionListComponent implements OnInit {
  private questionService = inject(QuestionService);
  private toastService = inject(ToastService);
  private modalService = inject(ModalService);

  Math = Math;

  // Data
  questions = signal<Question[]>([]);

  // Loading states
  loading = signal(true);
  submitting = signal(false);
  error = signal<string | null>(null);

  // Pagination
  currentPage = signal(1);
  totalPages = signal(1);
  totalItems = signal(0);
  itemsPerPage = signal(20);
  itemsPerPageOptions = [10, 20, 50, 100];

  // Filters
  activeFilter = signal<'all' | 'pending' | 'unanswered' | 'answered'>('all');
  searchQuery = signal('');
  sortBy = signal<'-createdAt' | 'createdAt' | '-answersCount' | 'answersCount'>('-createdAt');
  showAdvancedFilters = signal(false);
  
  // Advanced filters
  statusFilter = signal<string>('');
  dateFrom = signal<string>('');
  dateTo = signal<string>('');

  // Bulk actions
  selectedQuestions = signal<Set<string>>(new Set());
  showBulkActions = signal(false);

  // Answer modal
  selectedQuestion = signal<Question | null>(null);
  answerText = signal('');

  // Delete confirmation
  deleteQuestionId = signal<string | null>(null);

  ngOnInit(): void {
    this.loadQuestions();
  }

  loadQuestions(): void {
    this.loading.set(true);
    this.error.set(null);

    const params: any = {
      page: this.currentPage(),
      limit: this.itemsPerPage(),
      sort: this.sortBy()
    };

    // Apply filters
    if (this.activeFilter() === 'pending') {
      params.status = 'pending';
    } else if (this.activeFilter() === 'unanswered') {
      params.answered = false;
    } else if (this.activeFilter() === 'answered') {
      params.status = 'answered';
    }

    // Advanced filters
    if (this.statusFilter()) {
      params.status = this.statusFilter();
    }
    
    if (this.dateFrom()) {
      params.dateFrom = this.dateFrom();
    }
    
    if (this.dateTo()) {
      params.dateTo = this.dateTo();
    }

    if (this.searchQuery()) {
      params.search = this.searchQuery();
    }

    this.questionService.getQuestions(params).subscribe({
      next: (response) => {
        const questions = response.data.questions;
        this.questions.set(questions);
        this.totalPages.set(response.data.pagination.pages);
        this.totalItems.set(response.data.pagination.total);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load questions');
        this.toastService.error('Failed to load questions');
        this.loading.set(false);
      }
    });
  }

  // Filter handlers
  setFilter(filter: 'all' | 'pending' | 'unanswered' | 'answered'): void {
    this.activeFilter.set(filter);
    this.currentPage.set(1);
    this.loadQuestions();
  }

  toggleAdvancedFilters(): void {
    this.showAdvancedFilters.update(val => !val);
  }

  clearAllFilters(): void {
    this.activeFilter.set('all');
    this.searchQuery.set('');
    this.statusFilter.set('');
    this.dateFrom.set('');
    this.dateTo.set('');
    this.sortBy.set('-createdAt');
    this.currentPage.set(1);
    this.loadQuestions();
  }

  onSortChange(sort: '-createdAt' | 'createdAt' | '-answersCount' | 'answersCount'): void {
    this.sortBy.set(sort);
    this.currentPage.set(1);
    this.loadQuestions();
  }

  onItemsPerPageChange(): void {
    this.currentPage.set(1);
    this.loadQuestions();
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadQuestions();
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.onSearch();
  }

  // Bulk selection
  toggleQuestionSelection(questionId: string): void {
    this.selectedQuestions.update(selected => {
      const newSet = new Set(selected);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      this.showBulkActions.set(newSet.size > 0);
      return newSet;
    });
  }

  toggleAllQuestions(): void {
    const allSelected = this.areAllQuestionsSelected();
    if (allSelected) {
      this.selectedQuestions.set(new Set());
      this.showBulkActions.set(false);
    } else {
      const allIds = this.questions().map(q => q._id);
      this.selectedQuestions.set(new Set(allIds));
      this.showBulkActions.set(true);
    }
  }

  areAllQuestionsSelected(): boolean {
    const selected = this.selectedQuestions();
    const questions = this.questions();
    return questions.length > 0 && questions.every(q => selected.has(q._id));
  }

  isQuestionSelected(questionId: string): boolean {
    return this.selectedQuestions().has(questionId);
  }

  clearSelection(): void {
    this.selectedQuestions.set(new Set());
    this.showBulkActions.set(false);
  }

  bulkDelete(): void {
    const selectedIds = Array.from(this.selectedQuestions());
    if (selectedIds.length === 0) return;

    if (!confirm(`Are you sure you want to delete ${selectedIds.length} question(s)?`)) {
      return;
    }

    this.submitting.set(true);
    
    // Delete questions one by one (or implement a bulk delete API endpoint)
    const deletePromises = selectedIds.map(id => 
      this.questionService.deleteQuestion(id).toPromise()
    );

    Promise.all(deletePromises).then(() => {
      this.toastService.success(`${selectedIds.length} question(s) deleted successfully`);
      this.clearSelection();
      this.loadQuestions();
      this.submitting.set(false);
    }).catch(() => {
      this.toastService.error('Failed to delete some questions');
      this.submitting.set(false);
    });
  }

  // Pagination
  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadQuestions();
  }

  getPageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      if (current <= 3) {
        pages.push(1, 2, 3, 4, -1, total);
      } else if (current >= total - 2) {
        pages.push(1, -1, total - 3, total - 2, total - 1, total);
      } else {
        pages.push(1, -1, current - 1, current, current + 1, -1, total);
      }
    }

    return pages;
  }

  // Answer Modal
  openAnswerModal(question: Question): void {
    this.selectedQuestion.set(question);
    this.answerText.set(question.answer || '');
    this.modalService.open('answer-question-modal');
  }

  closeAnswerModal(): void {
    this.modalService.close('answer-question-modal');
    this.selectedQuestion.set(null);
    this.answerText.set('');
  }

  isAnswerModalOpen(): boolean {
    return this.modalService.isOpen('answer-question-modal');
  }

  submitAnswer(): void {
    const question = this.selectedQuestion();
    const answer = this.answerText().trim();

    if (!question || !answer) {
      this.toastService.error('Please provide an answer');
      return;
    }

    this.submitting.set(true);

    this.questionService.answerQuestion(question._id, { answer }).subscribe({
      next: (response) => {
        this.submitting.set(false);
        
        // Extract userId - handle both string and object formats
        const responseUserId = response.data?.userId;
        const userId = typeof responseUserId === 'string' 
          ? responseUserId 
          : (typeof responseUserId === 'object' && responseUserId?._id) 
            ? responseUserId._id 
            : '';
        
        // Create new answer object from response
        const newAnswer: Answer = {
          _id: response.data?._id || new Date().getTime().toString(),
          userId: userId,
          answer: response.data?.answer || answer,
          isSellerAnswer: response.data?.isSellerAnswer ?? true,
          helpfulCount: 0,
          createdAt: response.data?.createdAt || new Date().toISOString()
        };
        
        // Update local state - add the new answer to the answers array
        this.questions.update(questions => 
          questions.map(q => {
            if (q._id === question._id) {
              const updatedAnswers = [...(q.answers || []), newAnswer];
              return {
                ...q,
                answers: updatedAnswers,
                answersCount: updatedAnswers.length,
                status: 'answered' as const,
                // Keep legacy fields updated for backward compatibility
                answer: newAnswer.answer,
                isSellerAnswer: true,
                answeredAt: newAnswer.createdAt
              };
            }
            return q;
          })
        );
        
        this.closeAnswerModal();
        this.toastService.success(response.message || 'Question answered successfully');
      },
      error: (err) => {
        this.submitting.set(false);
        const errorMessage = err.error?.message || err.message || 'Failed to submit answer';
        this.toastService.error(errorMessage);
      }
    });
  }

  // Delete handlers
  confirmDelete(questionId: string): void {
    this.deleteQuestionId.set(questionId);
    this.modalService.open('delete-question-modal');
  }

  cancelDelete(): void {
    this.modalService.close('delete-question-modal');
    this.deleteQuestionId.set(null);
  }

  isDeleteModalOpen(): boolean {
    return this.modalService.isOpen('delete-question-modal');
  }

  deleteQuestion(): void {
    const questionId = this.deleteQuestionId();
    if (!questionId) return;

    this.submitting.set(true);

    this.questionService.deleteQuestion(questionId).subscribe({
      next: () => {
        this.toastService.success('Question deleted successfully');
        this.cancelDelete();
        this.loadQuestions();
        this.submitting.set(false);
      },
      error: () => {
        this.toastService.error('Failed to delete question');
        this.submitting.set(false);
      }
    });
  }

  // Utility methods
  getProductTitle(question: Question): string {
    if (typeof question.productId === 'object' && question.productId?.title) {
      return question.productId.title;
    }
    return 'Unknown Product';
  }

  getProductImage(question: Question): string | null {
    if (typeof question.productId === 'object' && question.productId?.images?.length) {
      return question.productId.images[0];
    }
    return null;
  }

  getUserName(question: Question): string {
    if (typeof question.userId === 'object') {
      const user = question.userId;
      if (user.firstName || user.lastName) {
        return `${user.firstName || ''} ${user.lastName || ''}`.trim();
      }
      return user.email || 'Anonymous';
    }
    return 'Anonymous';
  }

  getUserAvatar(question: Question): string | null {
    if (typeof question.userId === 'object' && question.userId?.avatar) {
      return question.userId.avatar;
    }
    return null;
  }

  getAnsweredByName(question: Question): string {
    // Always return 'Admin' for seller answers
    if (question.isSellerAnswer) {
      return 'Admin';
    }
    
    if (typeof question.answeredBy === 'object' && question.answeredBy) {
      const user = question.answeredBy;
      if (user.firstName || user.lastName) {
        return `${user.firstName || ''} ${user.lastName || ''}`.trim();
      }
      return user.email || 'Admin';
    }
    return 'Admin';
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'approved':
      case 'answered':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'pending':
      default:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    }
  }

  truncateText(text: string, maxLength: number = 100): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  // Helper methods for answers array
  
  /**
   * Get all answers for a question
   */
  getAnswers(question: Question): Answer[] {
    return question.answers || [];
  }

  /**
   * Get seller answers only
   */
  getSellerAnswers(question: Question): Answer[] {
    return (question.answers || []).filter(a => a.isSellerAnswer);
  }

  /**
   * Get the latest seller answer
   */
  getLatestSellerAnswer(question: Question): Answer | null {
    const sellerAnswers = this.getSellerAnswers(question);
    if (sellerAnswers.length === 0) return null;
    // Return the most recent one (last in array since sorted by createdAt)
    return sellerAnswers[sellerAnswers.length - 1];
  }

  /**
   * Check if question has any seller answer
   */
  hasSellerAnswer(question: Question): boolean {
    return this.getSellerAnswers(question).length > 0;
  }

  /**
   * Check if question has any answer (seller or customer)
   */
  hasAnyAnswer(question: Question): boolean {
    return (question.answers?.length || 0) > 0 || !!question.answer;
  }
}
