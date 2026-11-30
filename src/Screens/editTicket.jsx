import "../CSS/ticket.css";
import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";

function EditTicket() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Placeholder values that will eventually come from your database
  const [company, setCompany] = useState("Northstar");
  const [jobTitle, setJobTitle] = useState("Software Engineer");
  const [status, setStatus] = useState("Interview");
  const [appliedDate, setAppliedDate] = useState("2026-11-02");
  const [interviewDate, setInterviewDate] = useState("2026-11-12");
  const [jobLink, setJobLink] = useState("https://example.com");
  const [notes, setNotes] = useState(
    "Review React hooks. Prepare questions for the recruiter.",
  );

  return (
    <>
      <header className="navbar" onClick={() => navigate("/dashboard")}>
        ApplyTrack
      </header>

      <main className="application-page">
        <h1 className="company-name">Edit Application</h1>

        <section className="application-details edit-details">
          <div className="edit-field">
            <label>Company Name</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>

          <div className="edit-field">
            <label>Job Title</label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>

          <div className="edit-field">
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Saved">Saved</option>
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Rejected">Rejected</option>
              <option value="Offer">Offer</option>
            </select>
          </div>

          <div className="edit-field">
            <label>Applied Date</label>
            <input
              type="date"
              value={appliedDate}
              onChange={(e) => setAppliedDate(e.target.value)}
            />
          </div>

          <div className="edit-field">
            <label>Interview Date</label>
            <input
              type="date"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
            />
          </div>

          <div className="edit-field">
            <label>Job Posting URL</label>
            <input
              type="url"
              value={jobLink}
              onChange={(e) => setJobLink(e.target.value)}
            />
          </div>

          <div className="edit-field">
            <label>Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows="5"
            />
          </div>

          <div className="actions">
            <button
              className="save-button"
              onClick={() => navigate(`/ticket/${id}`)}
            >
              Save
            </button>

            <button
              className="edit-button"
              onClick={() => navigate(`/ticket/${id}`)}
            >
              Cancel
            </button>
          </div>
        </section>
      </main>
    </>
  );
}

export default EditTicket;
