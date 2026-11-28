import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { StockIssue } from '../../shared/models/issue.model';
import { SearchParams, PaginatedResponse, Pageable } from '../../shared/models';
import { ListResponse, normalizeListResponse } from '../utils/paginated-response';

@Injectable({
  providedIn: 'root'
})
export class StockIssueService {
  private readonly apiUrl = `${environment.apiUrl}/stock-issues`;

  constructor(private http: HttpClient) {}

  getAll(pageable?: Pageable, filters?: SearchParams): Observable<PaginatedResponse<StockIssue>> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (key === 'search') {
          return;
        }
        const value = filters[key];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }
    return this.http.get<ListResponse<StockIssue>>(this.apiUrl, { params }).pipe(
      map(response => normalizeListResponse(response, pageable, filters)),
      catchError(this.handleError)
    );
  }

  getById(id: number): Observable<StockIssue> {
    return this.http.get<StockIssue>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  getByNumber(issueNumber: string): Observable<StockIssue> {
    return this.http.get<StockIssue>(`${this.apiUrl}/number/${issueNumber}`).pipe(
      catchError(this.handleError)
    );
  }

  create(issue: StockIssue): Observable<StockIssue> {
    return this.http.post<StockIssue>(this.apiUrl, issue).pipe(
      catchError(this.handleError)
    );
  }

  update(id: number, issue: StockIssue): Observable<StockIssue> {
    return this.http.put<StockIssue>(`${this.apiUrl}/${id}`, issue).pipe(
      catchError(this.handleError)
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'An unknown error occurred';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else if (error.error && error.error.message) {
      errorMessage = error.error.message;
    } else if (error.status) {
      errorMessage = `Error ${error.status}: ${error.statusText}`;
    }
    console.error('StockIssueService error:', error);
    return throwError(() => new Error(errorMessage));
  }
}