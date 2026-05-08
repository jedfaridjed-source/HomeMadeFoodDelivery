import { TestBed } from '@angular/core/testing';

import { KoujinaService } from './koujina.service';

describe('KoujinaService', () => {
  let service: KoujinaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(KoujinaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
