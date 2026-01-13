import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResetForgotPasswordComponentForm } from './reset-forgot-password.component';

describe('ResetForgotPasswordComponentForm', () => {
  let component: ResetForgotPasswordComponentForm;
  let fixture: ComponentFixture<ResetForgotPasswordComponentForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResetForgotPasswordComponentForm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResetForgotPasswordComponentForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
