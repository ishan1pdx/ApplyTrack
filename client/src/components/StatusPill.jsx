// Coloured label for an application status (Saved, Applied, Interviewing, ...).
export default function StatusPill({ status }) {
  if (!status) return null;
  return (
    <span className={`status-pill status-${status.toLowerCase()}`}>{status}</span>
  );
}
