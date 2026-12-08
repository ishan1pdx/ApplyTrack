import { useNavigate } from "react-router-dom";
import AuthForm from "../../client/src/components/AuthForm";
import { register } from "../../client/src/api/auth";
import "../CSS/ticket.css";

function Register() {
  const navigate = useNavigate();

  // Registration starts a session. Errors are shown by AuthForm.
  async function handleRegister(credentials) {
    await register(credentials);
    navigate("/dashboard");
  }

  return (
    <div className="app-container">
      <header className="navbar">ApplyTrack</header>
      <main className="application-container">
        <AuthForm mode="register" onSubmit={handleRegister} />
      </main>
    </div>
  );
}

export default Register;
