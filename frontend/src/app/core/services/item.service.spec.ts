import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ItemService } from './item.service';
import { Item } from '../../shared/models/item.model';

describe('ItemService', () => {
  let service: ItemService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ItemService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ItemService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('paginates active-item array responses for dropdown callers', () => {
    const items: Item[] = [
      { itemId: 1, itemCode: 'A', itemName: 'Alpha', unit: 'ea' },
      { itemId: 2, itemCode: 'B', itemName: 'Beta', unit: 'ea' },
      { itemId: 3, itemCode: 'C', itemName: 'Gamma', unit: 'ea' }
    ];

    service.getActive({ page: 1, size: 1 }).subscribe(response => {
      expect(response.content).toEqual([items[1]]);
      expect(response.totalElements).toBe(3);
      expect(response.number).toBe(1);
    });

    httpTestingController.expectOne(request => request.url.endsWith('/items/active'))
      .flush(items);
  });
});
