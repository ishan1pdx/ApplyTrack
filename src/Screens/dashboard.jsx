import "../CSS/dashboard.css";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  return (
    <>
      <header className="navbar" onClick={() => navigate("/dashboard")}>
        ApplyTrack
      </header>

      <main>
        <div className="page-header">
          <h1>My applications</h1>
          <button className="add-button" onClick={() => navigate("/newTicket")}>
            + Add Application
          </button>
        </div>

        <section className="stats">
          <div className="stat">3 total</div>
          <div className="stat">1 applied</div>
          <div className="stat">1 interview</div>
          <div className="stat">1 saved</div>
        </section>

        <section className="filters">
          <input type="text" placeholder="Search company or role..." />

          <select>
            <option>Status: All</option>
            <option>Applied</option>
            <option>Interview</option>
            <option>Saved</option>
          </select>
        </section>

        <table>
          <thead>
            <tr>
              <th>Company / role</th>
              <th>Status</th>
              <th>Applied</th>
            </tr>
          </thead>

          <tbody>
            <tr onClick={() => navigate("/ticket/1")} className="clickable-row">
              <td>Northstar · Software Engineer</td>
              <td>Interview</td>
              <td>Nov 2</td>
            </tr>

            <tr onClick={() => navigate("/ticket/2")} className="clickable-row">
              <td>Cedar Labs · Frontend Developer</td>
              <td>Applied</td>
              <td>Nov 4</td>
            </tr>

            <tr onClick={() => navigate("/ticket/3")} className="clickable-row">
              <td>Harbor Tech · Backend Engineer</td>
              <td>Saved</td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
      </main>
    </>
  );
}

export default Dashboard;
