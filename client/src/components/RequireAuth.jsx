import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentUser, logout } from '../api/auth';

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
  if (session.key !== location.key) return <p>Checking session…</p>;
  if (session.error?.status === 401) return <Navigate to="/login" replace />;
  if (session.error) return <p role="alert">{session.error.message} <button onClick={() => setRetry((value) => value + 1)}>Retry</button></p>;
  return (
    <>
      <div className="session-bar">
        <span>{session.user.email}</span>
        <button onClick={handleLogout} disabled={signingOut}>{signingOut ? 'Logging out…' : 'Log out'}</button>
        {logoutError && <p role="alert">{logoutError}</p>}
      </div>
      <Outlet />
    </>
  );
}
