import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Landing() {
  const [showLogin, setShowLogin] = useState(false);
  const [collegeEmail, setCollegeEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const loginHandler = async (e) => {
    e.preventDefault();

    try {
      const { data } = await axios.post(
        "http://localhost:8000/api/v1/users/login",
        { collegeEmail, password }
      );

      localStorage.setItem("token", data.token);
      navigate("/home");
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div style={{
      height: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "column",
      background: "#f5f6fa"
    }}>
      <h1 style={{ fontSize: "40px", marginBottom: "10px" }}>
        Welcome to CamCon
      </h1>

      <p style={{ marginBottom: "30px", color: "gray" }}>
        Campus Marketplace for MSAJCE Students
      </p>

      {!showLogin && (
        <button
          onClick={() => setShowLogin(true)}
          style={{
            padding: "10px 40px",
            fontSize: "18px",
            backgroundColor: "#1976d2",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer"
          }}
        >
          Login
        </button>
      )}

      {showLogin && (
        <form onSubmit={loginHandler} style={{ width: "300px" }}>
          <input
            type="email"
            placeholder="College Email"
            value={collegeEmail}
            onChange={(e) => setCollegeEmail(e.target.value)}
            required
            style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
          />

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "10px",
              backgroundColor: "#2e7d32",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer"
            }}
          >
            Login
          </button>
        </form>
      )}
    </div>
  );
}