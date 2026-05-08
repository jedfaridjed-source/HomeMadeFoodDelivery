import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisplayPlatsKoujinaComponent } from './display-plats-koujina.component';

describe('DisplayPlatsKoujinaComponent', () => {
  let component: DisplayPlatsKoujinaComponent;
  let fixture: ComponentFixture<DisplayPlatsKoujinaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DisplayPlatsKoujinaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DisplayPlatsKoujinaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
