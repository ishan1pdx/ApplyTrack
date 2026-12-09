import { useNavigate } from "react-router-dom";
import AuthForm from "../../client/src/components/AuthForm";
import AuthLayout from "../../client/src/components/AuthLayout";
import { register } from "../../client/src/api/auth";

function Register() {
  const navigate = useNavigate();

  // Registration starts a session. Errors are shown by AuthForm.
  async function handleRegister(credentials) {
    await register(credentials);
    navigate("/dashboard");
  }

  return (
    <AuthLayout>
      <AuthForm mode="register" onSubmit={handleRegister} />
    </AuthLayout>
  );
}

export default Register;
