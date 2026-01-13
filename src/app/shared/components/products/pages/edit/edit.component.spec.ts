import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditComponentProducts } from './edit.component';

describe('EditComponentProducts', () => {
  let component: EditComponentProducts;
  let fixture: ComponentFixture<EditComponentProducts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditComponentProducts]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditComponentProducts);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
