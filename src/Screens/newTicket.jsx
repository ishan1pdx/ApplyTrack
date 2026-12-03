import { useNavigate } from "react-router-dom";
import ApplicationForm from "../../client/src/components/ApplicationForm";
import { todayDate } from "../../client/src/components/applicationValidation";
import { createApplication } from "../../client/src/api/applications";
import "../CSS/newTicket.css";

function NewTicket() {
  const navigate = useNavigate();

  // Errors are thrown back to ApplicationForm so it can show them and keep
  // the user's input; we only navigate away after a successful save.
  async function handleSave(application) {
    const saved = await createApplication(application);
    navigate(`/ticket/${saved.id}`);
  }

  return (
    <div className="app-container">
      <header className="navbar" onClick={() => navigate("/dashboard")}>
        ApplyTrack
      </header>

      <main className="application-container">
        <ApplicationForm
          title="Add application"
          submitLabel="Save application"
          initialValues={{ status: "Applied", applicationDate: todayDate() }}
          onSubmit={handleSave}
          onCancel={() => navigate("/dashboard")}
        />
      </main>
    </div>
  );
}

export default NewTicket;
