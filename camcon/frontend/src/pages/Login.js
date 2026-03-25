import { useState, useContext, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Login() {
  const [collegeEmail, setCollegeEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, isLoggedIn } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn) {
      navigate("/");
    }
  }, [isLoggedIn, navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      const { data } = await axios.post(
        "/api/v1/users/login",
        { collegeEmail, password }
      );

      login(data.token, data.user);
      alert("Login successful");
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  const fallingItems = ["📦", "📱", "💻", "🎧", "📚", "👕", "👟", "🎒", "🎮", "🎸", "🛒", "🛍️"];

  return (
    <>
      <style>
        {`
          .falling-container {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
            pointer-events: none;
            z-index: 0;
          }
          .falling-item {
            position: absolute;
            top: -10%;
            font-size: 2rem;
            animation: fall linear infinite;
            opacity: 0.4;
          }
          @keyframes fall {
            0% {
              transform: translateY(-10vh) rotate(0deg);
              opacity: 0;
            }
            10% {
              opacity: 0.6;
            }
            90% {
              opacity: 0.6;
            }
            100% {
              transform: translateY(110vh) rotate(360deg);
              opacity: 0;
            }
          }
        `}
      </style>
      <div className="container mt-5">
        <div className="row align-items-center shadow-lg rounded overflow-hidden bg-white">
          {/* Left Side: Image and Welcome Text */}
          <div className="col-12 col-md-6 p-0 d-none d-md-block" style={{ backgroundColor: "#ffffff", position: "relative", overflow: "hidden" }}>

            {/* Falling effect background - now at zIndex: 0 to fall behind the logo */}
            <div className="falling-container" style={{ zIndex: 0 }}>
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="falling-item"
                  style={{
                    left: `${Math.random() * 100}%`,
                    animationDuration: `${Math.random() * 4 + 4}s`,
                    animationDelay: `-${Math.random() * 6}s`,
                    fontSize: `${Math.random() * 1.5 + 1.5}rem`
                  }}
                >
                  {fallingItems[Math.floor(Math.random() * fallingItems.length)]}
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-center align-items-center flex-column" style={{ height: "100%", position: "relative", zIndex: 1, paddingBottom: "80px" }}>
              <img
                src="/logo.png"
                alt="Campus Marketplace Logo"
                className="img-fluid w-100"
                style={{
                  height: "100%",
                  minHeight: "500px",
                  objectFit: "contain",
                  padding: "20px" /* Slightly reduced padding so logo fills more of the container to obscure falling items */
                }}
              />
            </div>

            <div
              className="position-absolute text-center w-100"
              style={{ bottom: "0", background: "rgba(255, 255, 255, 0.9)", padding: "20px 0", zIndex: 2, boxShadow: "0 -4px 15px rgba(0,0,0,0.05)" }}
            >
              <h3 className="fw-bold mb-1" style={{ color: "#2c3e50" }}>Welcome to CamCon!</h3>
              <p className="mb-0 text-muted">Your premier campus marketplace to buy and sell.</p>
            </div>
          </div>

          {/* Right Side: Login Form */}
          <div className="col-12 col-md-6 p-5">
            <h2 className="text-center mb-4 fw-bold" style={{ color: "#34495e" }}>Sign In</h2>
            <p className="text-center text-muted mb-4 d-md-none">Welcome to CamCon! Your campus marketplace.</p>

            <form onSubmit={submitHandler}>
              <div className="form-group mb-4">
                <label className="fw-semibold text-secondary mb-2">College Email</label>
                <input
                  type="email"
                  className="form-control form-control-lg bg-light border-0"
                  placeholder="student@college.com"
                  value={collegeEmail}
                  onChange={(e) => setCollegeEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group mb-4">
                <label className="fw-semibold text-secondary mb-2">Password</label>
                <input
                  type="password"
                  className="form-control form-control-lg bg-light border-0"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg w-100 mt-2"
                style={{
                  background: "linear-gradient(90deg, #4b6cb7 0%, #182848 100%)",
                  border: "none",
                  borderRadius: "30px",
                  fontWeight: "bold",
                  letterSpacing: "1px",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.2)"
                }}
              >
                Login
              </button>

              <div className="text-center mt-4">
                <p className="text-muted small">
                  🔒 College students only. Please use your official university email.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}