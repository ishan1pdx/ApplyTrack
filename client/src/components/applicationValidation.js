// Shared rules for the application form. Keep these in sync with
// server/validation.js.
export const STATUS_OPTIONS = ['Saved', 'Applied', 'Interviewing', 'Offer', 'Rejected'];

export const MAX_LENGTH = 100;
export const MAX_URL_LENGTH = 2048;
export const MAX_NOTES_LENGTH = 5000;

export const EMPTY_APPLICATION = {
  company: '',
  jobTitle: '',
  status: 'Applied',
  postingUrl: '',
  applicationDate: '',
  interviewDate: '',
  notes: '',
};

// Today's date in the user's time zone, as YYYY-MM-DD for <input type="date">.
export function todayDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateApplication(values) {
  const errors = {};
  const company = values.company.trim();
  const jobTitle = values.jobTitle.trim();
  const postingUrl = values.postingUrl.trim();

  if (!company) {
    errors.company = 'Company is required.';
  } else if (company.length > MAX_LENGTH) {
    errors.company = `Company must be ${MAX_LENGTH} characters or fewer.`;
  }

  if (!jobTitle) {
    errors.jobTitle = 'Job title is required.';
  } else if (jobTitle.length > MAX_LENGTH) {
    errors.jobTitle = `Job title must be ${MAX_LENGTH} characters or fewer.`;
  }

  if (!STATUS_OPTIONS.includes(values.status)) {
    errors.status = 'Choose a valid status.';
  }

  if (postingUrl && (!isHttpUrl(postingUrl) || postingUrl.length > MAX_URL_LENGTH)) {
    errors.postingUrl = 'Enter a valid http or https link.';
  }

  if (values.notes.trim().length > MAX_NOTES_LENGTH) {
    errors.notes = `Notes must be ${MAX_NOTES_LENGTH} characters or fewer.`;
  }

  return errors;
}
