import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeCurrentPasswordComponent } from './change-current-password.component';

describe('ChangeCurrentPasswordComponent', () => {
  let component: ChangeCurrentPasswordComponent;
  let fixture: ComponentFixture<ChangeCurrentPasswordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChangeCurrentPasswordComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChangeCurrentPasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
