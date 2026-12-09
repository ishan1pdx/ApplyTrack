import "../CSS/ticket.css";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getApplication, deleteApplication } from "../../client/src/api/applications";
import StatusPill from "../../client/src/components/StatusPill";

function formatApplicationDate(date) {
  if (!date) return "—";

  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function Ticket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete() {
    if (deleting || !window.confirm("Delete this application? This cannot be undone.")) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteApplication(id);
      navigate("/dashboard");
    } catch (error) {
      setDeleteError(error.message);
      setDeleting(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadApplication() {
      setIsLoading(true);
      setError("");

      try {
        const application = await getApplication(id, { signal: controller.signal });
        setApplication(application);
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setError(loadError.message || "Could not load this application.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadApplication();
    return () => controller.abort();
  }, [id]);

  return (
    <main className="page page-narrow">
      <button className="back-link" onClick={() => navigate("/dashboard")}>
        ← All applications
      </button>

      {isLoading ? (
        <div className="card page-status">Loading application...</div>
      ) : error ? (
        <p className="alert alert-error" role="alert">{error}</p>
      ) : (
        <article className="card detail-card">
          <header className="detail-header">
            <div className="detail-heading">
              <h1 className="job-title">{application.jobTitle}</h1>
              <p className="company-name">{application.company}</p>
            </div>
            <StatusPill status={application.status} />
          </header>

          <dl className="detail-grid">
            <div className="detail-item">
              <dt>Applied</dt>
              <dd>
                {formatApplicationDate(application.applicationDate)}
              </dd>
            </div>
            <div className="detail-item">
              <dt>Interview</dt>
              <dd>
                {formatApplicationDate(application.interviewDate)}
              </dd>
            </div>
            <div className="detail-item">
              <dt>Job posting</dt>
              <dd>
                {application.postingUrl ? (
                  <a
                    className="job-link"
                    href={application.postingUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View posting
                  </a>
                ) : (
                  "—"
                )}
              </dd>
            </div>
          </dl>

          <section className="notes">
            <h3>Notes</h3>
            <p className={application.notes ? "" : "notes-empty"}>
              {application.notes || "No notes added."}
            </p>
          </section>

          <div className="actions">
            <button
              className="btn btn-primary"
              onClick={() => navigate(`/ticket/${id}/edit`)}
            >
              Edit
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => navigate("/dashboard")}
            >
              Back
            </button>

            <button className="btn btn-danger delete-button" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </div>
          {deleteError && <p className="alert alert-error delete-error" role="alert">{deleteError}</p>}
        </article>
      )}
    </main>
  );
}

export default Ticket;
