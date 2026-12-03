const STATUS_OPTIONS = ['Saved', 'Applied', 'Interviewing', 'Offer', 'Rejected'];
const FIELDS = ['company', 'jobTitle', 'status', 'postingUrl', 'applicationDate', 'interviewDate', 'notes'];

function isDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}

function validateApplication(input, existing = null) {
  const errors = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { errors: { body: 'Send a JSON object.' } };
  }
  const unknown = Object.keys(input).filter((field) => !FIELDS.includes(field));
  if (unknown.length) errors.body = `Unknown fields: ${unknown.join(', ')}.`;
  if (existing && Object.keys(input).length === 0) errors.body = 'Provide at least one field to update.';

  const values = {
    company: '', jobTitle: '', status: 'Applied', postingUrl: '',
    applicationDate: null, interviewDate: null, notes: '',
    ...existing, ...input,
  };
  for (const field of ['company', 'jobTitle']) {
    if (typeof values[field] !== 'string' || !values[field].trim()) {
      errors[field] = `${field} is required.`;
    } else {
      values[field] = values[field].trim();
      if (values[field].length > 100) errors[field] = 'Use 100 characters or fewer.';
    }
  }
  if (!STATUS_OPTIONS.includes(values.status)) errors.status = 'Choose a valid status.';

  for (const [field, limit] of [['postingUrl', 2048], ['notes', 5000]]) {
    if (values[field] === null) values[field] = '';
    if (typeof values[field] !== 'string') {
      errors[field] = 'Use a string.';
    } else {
      values[field] = values[field].trim();
      if (values[field].length > limit) errors[field] = `Use ${limit} characters or fewer.`;
    }
  }
  if (typeof values.postingUrl === 'string' && values.postingUrl) {
    try {
      const url = new URL(values.postingUrl);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid protocol');
    } catch {
      errors.postingUrl = 'Use a valid http or https URL.';
    }
  }
  for (const field of ['applicationDate', 'interviewDate']) {
    if (values[field] === '') values[field] = null;
    if (values[field] !== null && (typeof values[field] !== 'string' || !isDate(values[field]))) {
      errors[field] = 'Use a real date in YYYY-MM-DD format or null.';
    }
  }
  // An omitted date defaults to today for a new Applied application.
  if (!existing && values.status === 'Applied' && !Object.hasOwn(input, 'applicationDate')) {
    values.applicationDate = new Date().toISOString().slice(0, 10);
  }
  return { errors, values: Object.fromEntries(FIELDS.map((field) => [field, values[field]])) };
}

module.exports = { STATUS_OPTIONS, validateApplication };
