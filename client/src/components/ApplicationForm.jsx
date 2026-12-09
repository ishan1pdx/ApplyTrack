import { useState } from 'react';
import './ApplicationForm.css';
import {
  STATUS_OPTIONS,
  MAX_LENGTH,
  MAX_URL_LENGTH,
  MAX_NOTES_LENGTH,
  EMPTY_APPLICATION,
  todayDate,
  validateApplication,
} from './applicationValidation';

const FIELDS = Object.keys(EMPTY_APPLICATION);

// Turns API values (which use null for empty fields) into form values.
function toFormValues(application) {
  const values = { ...EMPTY_APPLICATION };
  for (const field of FIELDS) {
    if (application[field] !== null && application[field] !== undefined) {
      values[field] = application[field];
    }
  }
  return values;
}

// Turns form values into the request body the API expects.
function toRequestBody(values) {
  return {
    company: values.company.trim(),
    jobTitle: values.jobTitle.trim(),
    status: values.status,
    postingUrl: values.postingUrl.trim(),
    applicationDate: values.applicationDate || null,
    interviewDate: values.interviewDate || null,
    notes: values.notes.trim(),
  };
}

// Shared form for adding and editing an application. On a valid submit it
// awaits onSubmit(application). If onSubmit throws an error with fieldErrors
// (like ApiError), those messages are shown next to the matching fields.
export default function ApplicationForm({
  title = 'Add application',
  submitLabel = 'Save application',
  initialValues = {},
  onSubmit,
  onCancel,
}) {
  const [startValues] = useState(() => toFormValues(initialValues));
  const [values, setValues] = useState(startValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };

    // Choosing Applied with no date fills in today, as in the mockup.
    if (name === 'status' && value === 'Applied' && !values.applicationDate) {
      nextValues.applicationDate = todayDate();
    }
    setValues(nextValues);

    // Once a field has been touched, re-check it as the user types.
    if (touched[name]) {
      setErrors(validateApplication(nextValues));
    }
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched({ ...touched, [name]: true });
    setErrors(validateApplication(values));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validateApplication(values);
    setErrors(nextErrors);
    setTouched(Object.fromEntries(FIELDS.map((field) => [field, true])));
    setFormError('');

    if (Object.keys(nextErrors).length > 0 || !onSubmit) {
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(toRequestBody(values));
    } catch (error) {
      const fieldErrors = error.fieldErrors || {};
      const { body, ...rest } = fieldErrors;
      setErrors(rest);
      setFormError(body || (Object.keys(rest).length ? 'Please fix the highlighted fields.' : error.message));
    } finally {
      setSubmitting(false);
    }
  }

  function handleCancel() {
    if (submitting) return;
    setValues(startValues);
    setErrors({});
    setTouched({});
    setFormError('');
    if (onCancel) {
      onCancel();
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
    showError(name) && (
      <p id={`${name}-error`} className="form-error">{errors[name]}</p>
    );

  return (
    <form className="application-form" onSubmit={handleSubmit} noValidate>
      <h1>{title}</h1>

      {formError && (
        <p className="form-error form-error-banner" role="alert">{formError}</p>
      )}

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="company">Company <span className="required">*</span></label>
          <input
            type="text"
            maxLength={MAX_LENGTH}
            {...fieldProps('company')}
          />
          {errorMessage('company')}
        </div>

        <div className="form-field">
          <label htmlFor="jobTitle">Job title <span className="required">*</span></label>
          <input
            type="text"
            maxLength={MAX_LENGTH}
            {...fieldProps('jobTitle')}
          />
          {errorMessage('jobTitle')}
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="postingUrl">Posting URL</label>
        <input
          type="url"
          placeholder="https://example.com/jobs/123"
          maxLength={MAX_URL_LENGTH}
          {...fieldProps('postingUrl')}
        />
        {errorMessage('postingUrl')}
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="status">Status</label>
          <select {...fieldProps('status')}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errorMessage('status')}
        </div>

        <div className="form-field">
          <label htmlFor="applicationDate">Application date</label>
          <input type="date" {...fieldProps('applicationDate')} />
          {errorMessage('applicationDate')}
        </div>

        <div className="form-field">
          <label htmlFor="interviewDate">Interview date</label>
          <input type="date" {...fieldProps('interviewDate')} />
          {errorMessage('interviewDate')}
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="notes">Notes</label>
        <textarea
          rows={5}
          maxLength={MAX_NOTES_LENGTH}
          {...fieldProps('notes')}
        />
        {errorMessage('notes')}
      </div>

      <div className="application-form-actions">
        <button type="button" className="btn btn-secondary" onClick={handleCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
