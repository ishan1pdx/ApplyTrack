import RequireAuth from "../client/src/components/RequireAuth";
import Dashboard from "./Screens/dashboard";
import Ticket from "./Screens/ticket";
import NewTicket from "./Screens/newTicket";
import EditTicket from "./Screens/editTicket";
import Login from "./Screens/login";
import Register from "./Screens/register";
import "./CSS/App.css";
import { Routes, Route, Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="not-found">
      <h1 className="page-title">Page not found</h1>
      <p>
        <Link to="/dashboard">Back to my applications</Link>
      </p>
    </main>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<RequireAuth />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/newTicket" element={<NewTicket />} />
        <Route path="/ticket/:id" element={<Ticket />} />
        <Route path="/ticket/:id/edit" element={<EditTicket />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
