import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Warehouse } from '../../shared/models/warehouse.model';
import { SearchParams, PaginatedResponse, Pageable } from '../../shared/models';
import { ListResponse, normalizeListResponse } from '../utils/paginated-response';

@Injectable({
  providedIn: 'root'
})
export class WarehouseService {
  private readonly apiUrl = `${environment.apiUrl}/warehouses`;

  constructor(private http: HttpClient) {}

  getAll(pageable?: Pageable, filters?: SearchParams): Observable<PaginatedResponse<Warehouse>> {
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
    return this.http.get<ListResponse<Warehouse>>(this.apiUrl, { params }).pipe(
      map(response => normalizeListResponse(response, pageable, filters)),
      catchError(this.handleError)
    );
  }

  getActive(filters?: SearchParams): Observable<PaginatedResponse<Warehouse>> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }
    return this.http.get<ListResponse<Warehouse>>(`${this.apiUrl}/active`, { params }).pipe(
      map(response => normalizeListResponse(response, undefined, filters)),
      catchError(this.handleError)
    );
  }

  search(term: string): Observable<Warehouse[]> {
    return this.getAll(undefined, { search: term }).pipe(
      map(response => response.content)
    );
  }

  getById(id: number): Observable<Warehouse> {
    return this.http.get<Warehouse>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  getByCode(code: string): Observable<Warehouse> {
    return this.http.get<Warehouse>(`${this.apiUrl}/code/${code}`).pipe(
      catchError(this.handleError)
    );
  }

  create(warehouse: Warehouse): Observable<Warehouse> {
    return this.http.post<Warehouse>(this.apiUrl, warehouse).pipe(
      catchError(this.handleError)
    );
  }

  update(id: number, warehouse: Warehouse): Observable<Warehouse> {
    return this.http.put<Warehouse>(`${this.apiUrl}/${id}`, warehouse).pipe(
      catchError(this.handleError)
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  deactivate(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/deactivate`, {}).pipe(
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
    console.error('WarehouseService error:', error);
    return throwError(() => new Error(errorMessage));
  }
}