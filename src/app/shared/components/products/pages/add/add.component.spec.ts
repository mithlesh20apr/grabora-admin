import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddComponentProducts } from './add.component';

describe('AddComponentProducts', () => {
  let component: AddComponentProducts;
  let fixture: ComponentFixture<AddComponentProducts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddComponentProducts]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddComponentProducts);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
