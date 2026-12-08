import Dashboard from "./Screens/dashboard";
import Ticket from "./Screens/ticket";
import NewTicket from "./Screens/newTicket";
import EditTicket from "./Screens/editTicket";
import Login from "./Screens/login";
import Register from "./Screens/register";
import "./CSS/App.css";
import { Routes, Route, useNavigate, Navigate } from "react-router-dom";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/newTicket" element={<NewTicket />} />
      <Route path="/ticket/:id" element={<Ticket />} />
      <Route path="/ticket/:id/edit" element={<EditTicket />} />
      <Route path="*" element={<h1>Page Not Found &#128546;</h1>} />
    </Routes>
  );
}

export default App;
