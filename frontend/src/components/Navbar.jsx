import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">

      <div className="logo">
        🚗 Smart Parking
      </div>

      <div className="nav-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/confirm">Confirm</Link>
        <Link to="/leave">LeaveParking</Link>
        <Link to="/history">History</Link>
        <Link to="/">Logout</Link>
      </div>

    </nav>
  );
}

export default Navbar;