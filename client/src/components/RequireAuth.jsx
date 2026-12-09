import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentUser, logout } from '../api/auth';
import Brand from './Brand';

export default function RequireAuth() {
  const location = useLocation();
  const navigate = useNavigate();
  const [session, setSession] = useState({ key: null });
  const [retry, setRetry] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  useEffect(() => {
    let ignore = false;
    getCurrentUser().then(({ user }) => {
      if (!ignore) setSession({ key: location.key, user });
    }).catch((error) => {
      if (!ignore) setSession({ key: location.key, error });
    });
    return () => { ignore = true; };
  }, [location.key, retry]);
  async function handleLogout() {
    setSigningOut(true);
    setLogoutError('');
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      setLogoutError(error.message);
      setSigningOut(false);
    }
  }
  if (session.key !== location.key) return <p className="page-status">Checking session…</p>;
  if (session.error?.status === 401) return <Navigate to="/login" replace />;
  if (session.error) {
    return (
      <div className="page">
        <p className="alert alert-error" role="alert">
          {session.error.message}
          <button className="btn btn-secondary btn-small" onClick={() => setRetry((value) => value + 1)}>Retry</button>
        </p>
      </div>
    );
  }
  const { email } = session.user;
  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/dashboard" className="brand">
            <Brand />
          </Link>
          <div className="session">
            <span className="session-email">{email}</span>
            <button className="btn btn-nav btn-small" onClick={handleLogout} disabled={signingOut}>
              {signingOut ? 'Logging out…' : 'Log out'}
            </button>
          </div>
        </div>
      </header>
      {logoutError && (
        <div className="session-alert">
          <p className="alert alert-error" role="alert">{logoutError}</p>
        </div>
      )}
      <Outlet />
    </>
  );
}
