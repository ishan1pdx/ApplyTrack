import { useNavigate } from "react-router-dom";
import AuthForm from "../../client/src/components/AuthForm";
import { login } from "../../client/src/api/auth";
import "../CSS/ticket.css";

function Login() {
  const navigate = useNavigate();

  // Errors are thrown back to AuthForm so it can show them.
  async function handleLogin(credentials) {
    await login(credentials);
    navigate("/dashboard");
  }

  return (
    <div className="app-container">
      <header className="navbar">ApplyTrack</header>
      <main className="application-container">
        <AuthForm mode="login" onSubmit={handleLogin} />
      </main>
    </div>
  );
}

export default Login;
