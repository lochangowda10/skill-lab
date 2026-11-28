import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { WarehouseService } from './warehouse.service';
import { Warehouse } from '../../shared/models/warehouse.model';

describe('WarehouseService', () => {
  let service: WarehouseService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WarehouseService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(WarehouseService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('filters, sorts, and paginates array responses for the warehouse list', () => {
    const warehouses: Warehouse[] = [
      { warehouseId: 1, warehouseCode: 'N1', warehouseName: 'North Depot' },
      { warehouseId: 2, warehouseCode: 'W1', warehouseName: 'West Alpha' },
      { warehouseId: 3, warehouseCode: 'W2', warehouseName: 'West Beta' }
    ];

    service.getAll({ page: 1, size: 1, sort: 'warehouseName,desc' }, { search: 'west' })
      .subscribe(response => {
        expect(response.content).toEqual([warehouses[1]]);
        expect(response.totalElements).toBe(2);
        expect(response.number).toBe(1);
      });

    httpTestingController.expectOne(request => request.url.endsWith('/warehouses'))
      .flush(warehouses);
  });

  it('normalizes active-warehouse array responses for dropdown callers', () => {
    const warehouses: Warehouse[] = [
      { warehouseId: 1, warehouseCode: 'N1', warehouseName: 'North Depot' }
    ];

    service.getActive({ page: 0, size: 1000 }).subscribe(response => {
      expect(response.content).toEqual(warehouses);
      expect(response.totalElements).toBe(1);
    });

    httpTestingController.expectOne(request => request.url.endsWith('/warehouses/active'))
      .flush(warehouses);
  });
});
