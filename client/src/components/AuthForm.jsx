import { useState } from 'react';
import { Link } from 'react-router-dom';
import './AuthForm.css';
import {
  MAX_EMAIL_LENGTH,
  EMPTY_LOGIN,
  EMPTY_REGISTRATION,
  validateLogin,
  validateRegistration,
} from './authValidation';

const MODES = {
  login: {
    title: 'Log in',
    submitLabel: 'Log in',
    submittingLabel: 'Logging in…',
    empty: EMPTY_LOGIN,
    validate: validateLogin,
    passwordAutoComplete: 'current-password',
    switchText: "Don't have an account?",
    switchLink: '/register',
    switchLabel: 'Create one',
  },
  register: {
    title: 'Create account',
    submitLabel: 'Create account',
    submittingLabel: 'Creating account…',
    empty: EMPTY_REGISTRATION,
    validate: validateRegistration,
    passwordAutoComplete: 'new-password',
    switchText: 'Already have an account?',
    switchLink: '/login',
    switchLabel: 'Log in',
  },
};

// Shared login / registration form. On a valid submit it awaits
// onSubmit({ email, password }). If onSubmit throws an error with fieldErrors
// (like ApiError), those messages are shown next to the matching fields.
export default function AuthForm({ mode = 'login', onSubmit }) {
  const config = MODES[mode];
  const fields = Object.keys(config.empty);
  const [values, setValues] = useState(config.empty);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    if (touched[name]) {
      setErrors(config.validate(nextValues));
    }
  }

  function handleBlur(event) {
    setTouched({ ...touched, [event.target.name]: true });
    setErrors(config.validate(values));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = config.validate(values);
    setErrors(nextErrors);
    setTouched(Object.fromEntries(fields.map((field) => [field, true])));
    setFormError('');
    if (Object.keys(nextErrors).length > 0 || !onSubmit) return;

    setSubmitting(true);
    try {
      await onSubmit({ email: values.email.trim(), password: values.password });
    } catch (error) {
      const { body, ...rest } = error.fieldErrors || {};
      setErrors(rest);
      setFormError(body || (Object.keys(rest).length ? 'Please fix the highlighted fields.' : error.message));
      // Never keep a rejected password on screen.
      setValues((current) => ({ ...current, password: '', ...(mode === 'register' && { confirmPassword: '' }) }));
      setSubmitting(false);
    }
  }

  const showError = (name) => touched[name] && errors[name];

  const fieldProps = (name) => ({
    id: name,
    name,
    value: values[name],
    disabled: submitting,
    onChange: handleChange,
    onBlur: handleBlur,
    'aria-invalid': Boolean(showError(name)),
    'aria-describedby': showError(name) ? `${name}-error` : undefined,
  });

  const errorMessage = (name) =>
    showError(name) && <p id={`${name}-error`} className="form-error">{errors[name]}</p>;

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <h1>{config.title}</h1>

      {formError && <p className="form-error form-error-banner" role="alert">{formError}</p>}

      <div className="form-field">
        <label htmlFor="email">Email</label>
        <input type="email" autoComplete="email" maxLength={MAX_EMAIL_LENGTH} {...fieldProps('email')} />
        {errorMessage('email')}
      </div>

      <div className="form-field">
        <label htmlFor="password">Password</label>
        <input type="password" autoComplete={config.passwordAutoComplete} {...fieldProps('password')} />
        {mode === 'register' && !showError('password') && (
          <p className="form-hint">At least 8 characters.</p>
        )}
        {errorMessage('password')}
      </div>

      {mode === 'register' && (
        <div className="form-field">
          <label htmlFor="confirmPassword">Confirm password</label>
          <input type="password" autoComplete="new-password" {...fieldProps('confirmPassword')} />
          {errorMessage('confirmPassword')}
        </div>
      )}

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? config.submittingLabel : config.submitLabel}
      </button>

      <p className="auth-switch">
        {config.switchText} <Link to={config.switchLink}>{config.switchLabel}</Link>
      </p>
    </form>
  );
}
