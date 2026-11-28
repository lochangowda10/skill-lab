import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Item } from '../../shared/models/item.model';
import { SearchParams, PaginatedResponse, Pageable } from '../../shared/models';
import { ListResponse, normalizeListResponse } from '../utils/paginated-response';

@Injectable({
  providedIn: 'root'
})
export class ItemService {
  private readonly apiUrl = `${environment.apiUrl}/items`;

  constructor(private http: HttpClient) {}

  getAll(pageable?: Pageable, filters?: SearchParams): Observable<PaginatedResponse<Item>> {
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
    return this.http.get<ListResponse<Item>>(this.apiUrl, { params }).pipe(
      map(response => normalizeListResponse(response, pageable, filters)),
      catchError(this.handleError)
    );
  }

  getActive(filters?: SearchParams): Observable<PaginatedResponse<Item>> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }
    return this.http.get<ListResponse<Item>>(`${this.apiUrl}/active`, { params }).pipe(
      map(response => normalizeListResponse(response, undefined, filters)),
      catchError(this.handleError)
    );
  }

  search(term: string): Observable<Item[]> {
    return this.getAll({ page: 0, size: 1000 }, { search: term })
      .pipe(map(response => response.content));
  }

  getById(id: number): Observable<Item> {
    return this.http.get<Item>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  getByCode(code: string): Observable<Item> {
    return this.http.get<Item>(`${this.apiUrl}/code/${code}`).pipe(
      catchError(this.handleError)
    );
  }

  create(item: Item): Observable<Item> {
    return this.http.post<Item>(this.apiUrl, item).pipe(
      catchError(this.handleError)
    );
  }

  update(id: number, item: Item): Observable<Item> {
    return this.http.put<Item>(`${this.apiUrl}/${id}`, item).pipe(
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
    console.error('ItemService error:', error);
    return throwError(() => new Error(errorMessage));
  }
}