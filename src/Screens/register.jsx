import { useNavigate } from "react-router-dom";
import AuthForm from "../../client/src/components/AuthForm";
import { register, login } from "../../client/src/api/auth";
import "../CSS/ticket.css";

function Register() {
  const navigate = useNavigate();

  // Sign in right after creating the account so the user lands on their
  // dashboard. Errors are thrown back to AuthForm so it can show them.
  async function handleRegister(credentials) {
    await register(credentials);
    await login(credentials);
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
