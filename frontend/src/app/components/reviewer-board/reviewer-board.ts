import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

import { ReviewerService } from '../../services/reviewer';

import {
  Article,
  Reviewer,
  AssignmentRequest
} from '../../models/reviewer';

@Component({
  selector: 'app-reviewer-board',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reviewer-board.html',
  styleUrl: './reviewer-board.css'
})
export class ReviewerBoard implements OnInit {

  // Signals update the screen on their own, with or without zone.js,
  // so "Loading..." can never get stuck after the API responds.
  articles = signal<Article[]>([]);
  reviewers = signal<Reviewer[]>([]);
  selectedArticle = signal<Article | null>(null);

  articlesLoading = signal(false);
  reviewersLoading = signal(false);
  articlesFailed = signal(false);
  reviewersFailed = signal(false);

  assigningReviewerId = signal<number | null>(null);
  searchTerm = signal('');
  selectionError = signal('');

  // "articleId-reviewerId" pairs assigned during this session
  private assignedPairs = signal<Set<string>>(new Set());

  filteredReviewers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const list = this.reviewers();
    if (!term) return list;

    return list.filter(r =>
      r.name.toLowerCase().includes(term) ||
      (r.keywords ?? []).some(k => k.toLowerCase().includes(term))
    );
  });

  constructor(private reviewerService: ReviewerService) {}

  ngOnInit(): void {
    this.loadArticles();
    this.loadReviewers();
  }

  // ---------- Data loading ----------

  loadArticles(): void {
    this.articlesLoading.set(true);
    this.articlesFailed.set(false);

    this.reviewerService.getArticles()
      .pipe(finalize(() => this.articlesLoading.set(false)))
      .subscribe({
        next: (response) => this.articles.set(response.data ?? []),
        error: (error: HttpErrorResponse) => {
          this.articlesFailed.set(true);
          this.showError('Unable to load articles', error.error?.message || 'Please try again.');
        }
      });
  }

  loadReviewers(): void {
    this.reviewersLoading.set(true);
    this.reviewersFailed.set(false);

    this.reviewerService.getReviewers()
      .pipe(finalize(() => this.reviewersLoading.set(false)))
      .subscribe({
        next: (response) => this.reviewers.set(response.data ?? []),
        error: (error: HttpErrorResponse) => {
          this.reviewersFailed.set(true);
          this.showError('Unable to load reviewers', error.error?.message || 'Please try again.');
        }
      });
  }

  // ---------- Actions ----------

  selectArticle(article: Article): void {
    this.selectedArticle.set(article);
    this.searchTerm.set('');
    this.selectionError.set('');
  }

  isAssigned(reviewer: Reviewer): boolean {
    const article = this.selectedArticle();
    return !!article && this.assignedPairs().has(`${article.id}-${reviewer.id}`);
  }

  assignReviewer(reviewer: Reviewer): void {
    const article = this.selectedArticle();

    if (!article) {
      this.selectionError.set('Select an article first, then choose a reviewer.');
      Swal.fire({
        icon: 'warning',
        title: 'No article selected',
        text: this.selectionError(),
        confirmButtonColor: '#14597a'
      });
      return;
    }

    if (this.isAssigned(reviewer)) {
      Swal.fire({
        icon: 'info',
        title: 'Already assigned',
        text: `${reviewer.name} is already assigned to this article.`,
        confirmButtonColor: '#14597a'
      });
      return;
    }

    this.assigningReviewerId.set(reviewer.id);

    const request: AssignmentRequest = {
      article_id: article.id,
      reviewer_id: reviewer.id
    };

    this.reviewerService.assignReviewer(request)
      .pipe(finalize(() => this.assigningReviewerId.set(null)))
      .subscribe({
        next: (response) => {
          this.assignedPairs.update(set => new Set(set).add(`${article.id}-${reviewer.id}`));
          Swal.fire({
            icon: 'success',
            title: 'Reviewer assigned',
            text: response.message || `${reviewer.name} was assigned successfully.`,
            timer: 3000,
            timerProgressBar: true,
            confirmButtonColor: '#14597a'
          });
        },
        error: (error: HttpErrorResponse) =>
          this.showError('Assignment failed', this.friendlyError(error))
      });
  }

  // ---------- Alerts (SweetAlert2) ----------

  private showError(title: string, text: string): void {
    Swal.fire({ icon: 'error', title, text, confirmButtonColor: '#14597a' });
  }

  private friendlyError(error: HttpErrorResponse): string {
    if (error.status === 0) return 'Cannot reach the server. Check your connection and try again.';
    if (error.status === 422 || error.status === 400) {
      // Laravel-style validation errors: { message, errors: { field: [msg] } }
      const first = error.error?.errors
        ? (Object.values(error.error.errors)[0] as string[])?.[0]
        : null;
      return first || error.error?.message || 'The assignment could not be validated.';
    }
    if (error.status === 409) return error.error?.message || 'This reviewer is already assigned.';
    return error.error?.message || 'Something went wrong. Please try again.';
  }
}