import "../CSS/ticket.css";
import { useParams, useNavigate } from "react-router-dom";

function Ticket() {
  const { id } = useParams(); // needed for individual tickets
  const navigate = useNavigate(); // for navigating to edit page

  function Delete() {
    // put db interaction here
    navigate("/dashboard");
  }

  return (
    <>
      <header className="navbar" onClick={() => navigate("/dashboard")}>
        ApplyTrack
      </header>
      <main className="application-page">
        <h1 className="company-name">Northstar</h1>

        <section className="application-details">
          <h2 className="job-title">Software Engineer</h2>

          <div className="status">Interview</div>

          <div className="dates">
            <span>Applied: Nov 2, 2026</span>
            <span>Interview: Nov 12, 2026</span>
          </div>

          <a
            className="job-link"
            href="https://example.com"
            target="_blank"
            rel="noreferrer"
          >
            Open job posting
          </a>

          <div className="notes">
            <div>
              <b>Notes</b>
            </div>
            <p>Review React hooks. Prepare questions for the recruiter.</p>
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

            <button className="delete-button" onClick={() => Delete()}>
              Delete
            </button>
          </div>
        </section>
      </main>
      ID passed from the dashboard: {id}
    </>
  );
}

export default Ticket;
