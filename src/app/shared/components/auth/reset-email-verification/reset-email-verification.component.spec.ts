import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResetEmailVerificationComponent } from './reset-email-verification.component';

describe('ResetEmailVerificationComponent', () => {
  let component: ResetEmailVerificationComponent;
  let fixture: ComponentFixture<ResetEmailVerificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResetEmailVerificationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResetEmailVerificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
