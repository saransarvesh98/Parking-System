import { useState } from "react";
import { registerUser } from "../services/authService";
import { useNavigate, Link } from "react-router-dom";
import "../styles/auth.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const validate = () => {
    if (!name || !email || !password) {
      setError("All fields are required");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError("Invalid email format");
      return false;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return false;
    }

    return true;
  };

const register = async () => {
  setError("");

  if (!validate()) return;

  try {
    const res = await registerUser({ name, email, password });

    if (res.data.success) {
      navigate("/");
    } else {
      setError(res.data.message || "Registration failed");
    }

  } catch (e) {
    setError("Server error");
  }
};

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="app-title">SmartParking</h1>
        <h2 className="auth-title">Register</h2>

        <div className="auth-input-group">
          <input
            className="auth-input"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="auth-input-group">
          <input
            className="auth-input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="auth-input-group">
          <input
            className="auth-input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {/* ERROR MESSAGE */}
        {error && <p className="auth-error">{error}</p>}

        <button className="auth-btn" onClick={register}>
          Register
        </button>

        <p className="auth-footer">
          Already have an account? <Link to="/">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;