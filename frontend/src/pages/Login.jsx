import { useState } from "react";
import { loginUser } from "../services/authService";
import { useNavigate, Link } from "react-router-dom";
import "../styles/auth.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const validate = () => {
    if (!email || !password) {
      setError("All fields are required");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError("Invalid email format");
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    setError("");

    if (!validate()) return;

    try {
      const res = await loginUser({ email, password });

      // backend should send success flag
      if (!res.data || res.data.error) {
        setError("Invalid login credentials");
        return;
      }

      localStorage.setItem("userId", res.data.userId);
      localStorage.setItem("name", res.data.name);
      localStorage.setItem("role", res.data.role);

      navigate(res.data.role === "ADMIN" ? "/admin" : "/dashboard");

    } catch (e) {
      setError("Invalid login credentials");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="app-title">SmartParking</h1>
        <h2 className="auth-title">Login</h2>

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

        {/*  ERROR MESSAGE */}
        {error && <p className="auth-error">{error}</p>}

        <button className="auth-btn" onClick={handleLogin}>
          Login
        </button>

        <p className="auth-footer">
          New user? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;