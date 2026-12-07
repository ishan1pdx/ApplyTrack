import "../CSS/ticket.css";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const API_URL = "http://localhost:3001/api";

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

  function handleDelete() {
    navigate("/dashboard");
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadApplication() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/applications/${encodeURIComponent(id)}`,
          { signal: controller.signal },
        );
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Could not load this application.");
        }
        if (!result.application) {
          throw new Error("The server returned an invalid application.");
        }

        setApplication(result.application);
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
    <>
      <header className="navbar" onClick={() => navigate("/dashboard")}>
        ApplyTrack
      </header>
      <main className="application-page">
        {isLoading ? (
          <p>Loading application...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : (
          <>
            <h1 className="company-name">{application.company}</h1>

            <section className="application-details">
              <h2 className="job-title">{application.jobTitle}</h2>

              <div className="status">{application.status}</div>

              <div className="dates">
                <span>
                  Applied: {formatApplicationDate(application.applicationDate)}
                </span>
                <span>
                  Interview: {formatApplicationDate(application.interviewDate)}
                </span>
              </div>

              {application.postingUrl && (
                <a
                  className="job-link"
                  href={application.postingUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open job posting
                </a>
              )}

              <div className="notes">
                <div>
                  <b>Notes</b>
                </div>
                <p>{application.notes || "No notes added."}</p>
              </div>

              <div className="actions">
                <button
                  className="edit-button"
                  onClick={() => navigate(`/ticket/${id}/edit`)}
                >
                  Edit
                </button>

                <button
                  className="return-button"
                  onClick={() => navigate("/dashboard")}
                >
                  Back
                </button>

                <button className="delete-button" onClick={handleDelete}>
                  Delete
                </button>
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}

export default Ticket;
