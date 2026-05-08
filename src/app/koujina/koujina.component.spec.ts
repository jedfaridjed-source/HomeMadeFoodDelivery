import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KoujinaComponent } from './koujina.component';

describe('KoujinaComponent', () => {
  let component: KoujinaComponent;
  let fixture: ComponentFixture<KoujinaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ KoujinaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KoujinaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
