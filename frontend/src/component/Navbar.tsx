
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../style/navbar.css";

function Navbar() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        PropertyRental
      </Link>

      <div className="navbar-links">
        {token && user ? (
          <>
            {user.role === "PROPERTY_OWNER" && (
              <Link to="/owner">Dashboard</Link>
            )}

            {user.role === "TENANT" && (
              <Link to="/my-inquiries">My Inquiries</Link>
            )}

            <span className="navbar-user">{user.name}</span>

            <button
              type="button"
              onClick={handleLogout}
              className="navbar-logout"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup" className="navbar-signup">
              Signup
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
