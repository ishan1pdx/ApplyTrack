import { useNavigate } from "react-router-dom";
import AuthForm from "../../client/src/components/AuthForm";
import AuthLayout from "../../client/src/components/AuthLayout";
import { login } from "../../client/src/api/auth";

function Login() {
  const navigate = useNavigate();

  // Errors are thrown back to AuthForm so it can show them.
  async function handleLogin(credentials) {
    await login(credentials);
    navigate("/dashboard");
  }

  return (
    <AuthLayout>
      <AuthForm mode="login" onSubmit={handleLogin} />
    </AuthLayout>
  );
}

export default Login;
