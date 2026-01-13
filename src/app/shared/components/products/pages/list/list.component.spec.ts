import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListComponentProducts } from './list.component';

describe('ListComponentProducts', () => {
  let component: ListComponentProducts;
  let fixture: ComponentFixture<ListComponentProducts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListComponentProducts]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListComponentProducts);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
