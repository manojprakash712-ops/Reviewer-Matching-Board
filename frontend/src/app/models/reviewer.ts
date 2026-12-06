export interface Author {
  name: string;
  institution: string;
}

export interface Article {
  id: number;
  title: string;
  author: Author;
}

export interface Reviewer {
  id: number;
  name: string;
  institution: string;
  keywords: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface AssignmentRequest {
  article_id: number;
  reviewer_id: number;
}

export interface AssignmentResponse {
  success: boolean;
  message: string;
  data?: {
    article_id: number;
    reviewer_id: number;
    assigned_at: string;
  };
}