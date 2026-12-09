import "../CSS/newTicket.css";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ApplicationForm from "../../client/src/components/ApplicationForm";
import {
  getApplication,
  updateApplication,
} from "../../client/src/api/applications";

function EditTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Remember which id the result belongs to, so a stale result from a
  // previous id is never shown while the next one loads.
  const [loaded, setLoaded] = useState({ id: null, application: null, error: "" });

  useEffect(() => {
    let ignore = false;

    getApplication(id)
      .then((application) => {
        if (!ignore) setLoaded({ id, application, error: "" });
      })
      .catch((error) => {
        if (!ignore) setLoaded({ id, application: null, error: error.message });
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  const isCurrent = loaded.id === id;
  const application = isCurrent ? loaded.application : null;
  const loadError = isCurrent ? loaded.error : "";

  async function handleSave(changes) {
    await updateApplication(id, changes);
    navigate(`/ticket/${id}`);
  }

  let content;
  if (loadError) {
    content = (
      <p className="alert alert-error" role="alert">
        {loadError}
      </p>
    );
  } else if (!application) {
    content = <div className="card page-status">Loading application…</div>;
  } else {
    content = (
      <div className="card form-card">
        <ApplicationForm
          key={application.id}
          title="Edit application"
          submitLabel="Save changes"
          initialValues={application}
          onSubmit={handleSave}
          onCancel={() => navigate(`/ticket/${id}`)}
        />
      </div>
    );
  }

  return (
    <main className="page page-narrow">
      <button
        className="back-link"
        onClick={() => navigate(loadError ? "/dashboard" : `/ticket/${id}`)}
      >
        {loadError ? "← All applications" : "← Back to application"}
      </button>
      {content}
    </main>
  );
}

export default EditTicket;
