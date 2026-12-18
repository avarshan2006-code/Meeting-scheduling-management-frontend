
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="nav-brand">
        <CalendarDays size={25} />
        <span>MeetFlow</span>
      </Link>

      <div className="nav-right">
        <span>{user?.name || user?.email}</span>
        <button onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
