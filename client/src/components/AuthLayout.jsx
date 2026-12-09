import Brand from './Brand';
import './AuthForm.css';

// Centered card used by the login and registration pages.
export default function AuthLayout({ children }) {
  return (
    <main className="auth-page">
      <div className="auth-brand">
        <Brand size={28} />
      </div>
      <div className="auth-card card">{children}</div>
    </main>
  );
}
