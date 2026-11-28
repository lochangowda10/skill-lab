import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { StockReceipt } from '../../shared/models/receipt.model';
import { SearchParams, PaginatedResponse, Pageable } from '../../shared/models';
import { ListResponse, normalizeListResponse } from '../utils/paginated-response';

@Injectable({
  providedIn: 'root'
})
export class StockReceiptService {
  private readonly apiUrl = `${environment.apiUrl}/stock-receipts`;

  constructor(private http: HttpClient) {}

  getAll(pageable?: Pageable, filters?: SearchParams): Observable<PaginatedResponse<StockReceipt>> {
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
    return this.http.get<ListResponse<StockReceipt>>(this.apiUrl, { params }).pipe(
      map(response => normalizeListResponse(response, pageable, filters)),
      catchError(this.handleError)
    );
  }

  getById(id: number): Observable<StockReceipt> {
    return this.http.get<StockReceipt>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  getByNumber(receiptNumber: string): Observable<StockReceipt> {
    return this.http.get<StockReceipt>(`${this.apiUrl}/number/${receiptNumber}`).pipe(
      catchError(this.handleError)
    );
  }

  create(receipt: StockReceipt): Observable<StockReceipt> {
    return this.http.post<StockReceipt>(this.apiUrl, receipt).pipe(
      catchError(this.handleError)
    );
  }

  update(id: number, receipt: StockReceipt): Observable<StockReceipt> {
    return this.http.put<StockReceipt>(`${this.apiUrl}/${id}`, receipt).pipe(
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
    console.error('StockReceiptService error:', error);
    return throwError(() => new Error(errorMessage));
  }
}