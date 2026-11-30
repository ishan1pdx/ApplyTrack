import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../CSS/newTicket.css";

function NewTicket() {
  const navigate = useNavigate();

  const [formDataDefault] = useState({
    company: "Company",
    jobTitle: "Title",
    postingUrl: "URL",
    status: "Applied",
  });

  const [formData, setFormData] = useState({
    company: "",
    jobTitle: "",
    postingUrl: "",
    status: "",
    applicationDate: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = (e) => {
    console.log("Application saved:", formData); // add database interaction here

    navigate("/dashboard");
  };

  const handleCancel = () => {
    setFormData({
      company: "",
      jobTitle: "",
      postingUrl: "",
      status: "Applied",
      applicationDate: "",
    });

    navigate("/dashboard");
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="navbar" onClick={() => navigate("/dashboard")}>
        ApplyTrack
      </header>

      {/* Main Content */}
      <main className="application-container">
        <h1>Add application</h1>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label htmlFor="company">Company *</label>
            <input
              id="company"
              type="text"
              name="company"
              placeholder={formDataDefault.company}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="jobTitle">Job title *</label>
            <input
              id="jobTitle"
              type="text"
              name="jobTitle"
              placeholder={formDataDefault.jobTitle}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="postingUrl">Posting URL</label>
            <input
              id="postingUrl"
              type="url"
              name="postingUrl"
              placeholder={formDataDefault.postingUrl}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={formDataDefault.status}
              onChange={handleChange}
            >
              <option value="Applied">Applied</option>
              <option value="Interviewing">Interviewing</option>
              <option value="Offer">Offer</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="applicationDate">Application date</label>
            <input
              id="applicationDate"
              type="date"
              name="applicationDate"
              onChange={handleChange}
            />
          </div>

          {/* Buttons */}
          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                handleCancel();
              }}
            >
              Cancel
            </button>

            <button type="submit">Save application</button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default NewTicket;
