import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { StockTransfer, TransferStatus } from '../../shared/models/transfer.model';
import { SearchParams, PaginatedResponse, Pageable } from '../../shared/models';

@Injectable({
  providedIn: 'root'
})
export class StockTransferService {
  private readonly apiUrl = `${environment.apiUrl}/transfers`;

  constructor(private http: HttpClient) {}

  getAll(pageable?: Pageable, filters?: SearchParams): Observable<PaginatedResponse<StockTransfer>> {
    let params = new HttpParams();
    if (pageable) {
      params = params.set('page', pageable.page.toString())
        .set('size', pageable.size.toString());
      if (pageable.sort) {
        params = params.set('sort', pageable.sort);
      }
    }
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }
    return this.http.get<PaginatedResponse<StockTransfer>>(this.apiUrl, { params }).pipe(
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
    return this.http.patch<StockTransfer>(`${this.apiUrl}/${id}/complete`, {}).pipe(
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