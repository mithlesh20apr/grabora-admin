import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Basic email regex (reasonable for most use-cases)
const EMAIL_REGEX = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

/**
 * Validator: checks that a control value is a valid email address.
 */
export function emailValidator(): ValidatorFn {
	return (control: AbstractControl): ValidationErrors | null => {
		const value = control.value;
		if (value == null || value === '') return null;
		return EMAIL_REGEX.test(value) ? null : { email: true };
	};
}

/**
 * Validator: ensures username is lowercase and uses allowed characters.
 * Allowed: lowercase letters, numbers, dot, underscore, hyphen
 */
const USERNAME_REGEX = /^[a-z0-9._-]+$/;
export function usernameLowercaseValidator(): ValidatorFn {
	return (control: AbstractControl): ValidationErrors | null => {
		const value: string = control.value;
		if (!value) return null;
		if (!USERNAME_REGEX.test(value)) {
			return { usernameLowercase: true };
		}
		return null;
	};
}

/**
 * Validator: password strength. Checks for minimal requirements:
 * - min length (default 8)
 * - at least one lowercase, one uppercase, one digit and one special char
 */
export function passwordStrengthValidator(minLength = 8): ValidatorFn {
	const lower = /[a-z]/;
	const upper = /[A-Z]/;
	const digit = /[0-9]/;
	const special = /[^A-Za-z0-9]/;

	return (control: AbstractControl): ValidationErrors | null => {
		const value: string = control.value || '';
		if (!value) return null;

		const errors: ValidationErrors = {};
		if (value.length < minLength) errors['minLength'] = { requiredLength: minLength, actualLength: value.length };
		if (!lower.test(value)) errors['lowercase'] = true;
		if (!upper.test(value)) errors['uppercase'] = true;
		if (!digit.test(value)) errors['digit'] = true;
		if (!special.test(value)) errors['special'] = true;

		return Object.keys(errors).length ? { passwordStrength: errors } : null;
	};
}

export function matchPasswords(passwordControlName: string, confirmPasswordControlName: string): ValidatorFn {
	return (formGroup: AbstractControl): ValidationErrors | null => {
		const passwordControl = formGroup.get(passwordControlName);
		const confirmPasswordControl = formGroup.get(confirmPasswordControlName);
		if (!passwordControl || !confirmPasswordControl) return null;

		if (confirmPasswordControl.errors && !confirmPasswordControl.errors['passwordMismatch']) {
			// Other validators have found errors, do not overwrite
			return null;
		}
		if (passwordControl.value !== confirmPasswordControl.value) {
			confirmPasswordControl.setErrors({ passwordMismatch: true });
		} else {
			confirmPasswordControl.setErrors(null);
		}
		return null;
	};
}

/**
 * Helper to produce a user-friendly validation message for a control's errors.
 * Pass the control.errors object and an optional field label.
 */
export function getValidationMessage(errors: ValidationErrors | null | undefined, field = 'Field'): string | null {
	if (!errors) return null;
	if (errors['required']) return `${field} is required.`;
	if (errors['email']) return `${field} must be a valid email address.`;
	if (errors['usernameLowercase']) return `${field} must be lowercase and may include numbers, dot, underscore or hyphen.`;
	if (errors['passwordStrength']) {
		const detail = errors['passwordStrength'] as any;
		const parts: string[] = [];
		if (detail['minLength']) parts.push(`at least ${detail['minLength'].requiredLength} characters`);
		if (detail['lowercase']) parts.push('a lowercase letter');
		if (detail['uppercase']) parts.push('an uppercase letter');
		if (detail['digit']) parts.push('a number');
		if (detail['special']) parts.push('a special character');
		return `${field} must contain ${parts.join(', ')}.`;
	}
	// Fallback: return first error key
	const firstKey = Object.keys(errors)[0];
	return `${field} is invalid (${firstKey}).`;
}

export default {
	emailValidator,
	usernameLowercaseValidator,
	passwordStrengthValidator,
	getValidationMessage,
};

