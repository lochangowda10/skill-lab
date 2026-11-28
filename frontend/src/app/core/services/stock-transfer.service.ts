import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { StockTransfer } from '../../shared/models/transfer.model';
import { SearchParams, PaginatedResponse, Pageable } from '../../shared/models';
import { ListResponse, normalizeListResponse } from '../utils/paginated-response';

@Injectable({
  providedIn: 'root'
})
export class StockTransferService {
  private readonly apiUrl = `${environment.apiUrl}/stock-transfers`;

  constructor(private http: HttpClient) {}

  getAll(pageable?: Pageable, filters?: SearchParams): Observable<PaginatedResponse<StockTransfer>> {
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
    return this.http.get<ListResponse<StockTransfer>>(this.apiUrl, { params }).pipe(
      map(response => normalizeListResponse(response, pageable, filters)),
      catchError(this.handleError)
    );
  }

  getById(id: number): Observable<StockTransfer> {
    return this.http.get<StockTransfer>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  getByNumber(transferNumber: string): Observable<StockTransfer> {
    return this.http.get<StockTransfer>(`${this.apiUrl}/number/${transferNumber}`).pipe(
      catchError(this.handleError)
    );
  }

  create(transfer: StockTransfer): Observable<StockTransfer> {
    return this.http.post<StockTransfer>(this.apiUrl, transfer).pipe(
      catchError(this.handleError)
    );
  }

  update(id: number, transfer: StockTransfer): Observable<StockTransfer> {
    return this.http.put<StockTransfer>(`${this.apiUrl}/${id}`, transfer).pipe(
      catchError(this.handleError)
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  completeTransfer(id: number): Observable<StockTransfer> {
    return this.http.put<StockTransfer>(`${this.apiUrl}/${id}/complete`, {}).pipe(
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
    console.error('StockTransferService error:', error);
    return throwError(() => new Error(errorMessage));
  }
}