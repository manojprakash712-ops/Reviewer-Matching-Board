import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Article,
  Reviewer,
  ApiResponse,
  AssignmentRequest,
  AssignmentResponse
} from '../models/reviewer';

@Injectable({
  providedIn: 'root'
})
export class ReviewerService {

  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  // Get all articles
  getArticles(): Observable<ApiResponse<Article[]>> {
    return this.http.get<ApiResponse<Article[]>>(
      `${this.apiUrl}/articles`
    );
  }

  // Get all reviewers
  getReviewers(): Observable<ApiResponse<Reviewer[]>> {
    return this.http.get<ApiResponse<Reviewer[]>>(
      `${this.apiUrl}/reviewers`
    );
  }

  // Assign reviewer to article
  assignReviewer(
    request: AssignmentRequest
  ): Observable<AssignmentResponse> {

    return this.http.post<AssignmentResponse>(
      `${this.apiUrl}/assign`,
      request
    );
  }
}