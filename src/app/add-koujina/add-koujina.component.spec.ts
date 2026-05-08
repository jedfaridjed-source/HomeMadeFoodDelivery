import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddKoujinaComponent } from './add-koujina.component';

describe('AddKoujinaComponent', () => {
  let component: AddKoujinaComponent;
  let fixture: ComponentFixture<AddKoujinaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddKoujinaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddKoujinaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
