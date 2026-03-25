import { useNavigate, useLocation } from "react-router-dom";
import { useContext, useState, useEffect, useRef } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn, setIsLoggedIn, user } = useContext(AuthContext);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const logoutHandler = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setShowDropdown(false);
    navigate("/login");
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNav = (path) => {
    navigate(path);
    setShowDropdown(false);
  };

  const [search, setSearch] = useState("");

  const handleSearch = (e) => {
    if (e.key === "Enter" || e.type === "click") {
      const params = new URLSearchParams(location.search);
      if (search) {
        params.set("keyword", search);
      } else {
        params.delete("keyword");
      }
      navigate(`/?${params.toString()}`);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-between p-3 shadow-sm bg-white sticky-top">

      {/* Logo */}
      <div
        className="d-flex align-items-center"
        style={{ cursor: "pointer" }}
        onClick={() => navigate("/")}
      >
        <h3
          className="m-0 fw-bold d-flex align-items-center gap-2"
          style={{ color: "#2c3e50", letterSpacing: "-0.5px" }}
        >
          <span style={{ fontSize: "1.2rem" }}>🌿</span>
          <span>
            Cam<span style={{ color: "#4b6cb7" }}>Con</span>
          </span>
          <span style={{ fontSize: "1.2rem", transform: "scaleX(-1)" }}>🌿</span>
        </h3>
      </div>

      {/* Search Bar */}
      <div className="flex-grow-1 mx-4 position-relative d-flex justify-content-center">
        <div style={{ width: "100%", maxWidth: "600px", position: "relative" }}>
          <input
            type="text"
            className="form-control rounded-pill px-4 py-2"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearch}
            style={{
              backgroundColor: "#f4f5f7",
              border: "1px solid #e1e4e8",
              fontSize: "0.95rem"
            }}
          />

          <span
            style={{
              position: "absolute",
              right: "20px",
              top: "50%",
              transform: "translateY(-50%)",
              cursor: "pointer"
            }}
            onClick={handleSearch}
          >
            🔍
          </span>
        </div>
      </div>

      {/* Right Side */}
      <div className="d-flex align-items-center position-relative" ref={dropdownRef}>

        {isLoggedIn ? (
          <>
            {/* Sell Button */}
            <button
              className="btn d-flex align-items-center gap-2 px-4 fw-bold rounded-pill text-white"
              onClick={() => navigate("/sell")}
              style={{
                height: "46px",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #6B8DD6 100%)",
                border: "none",
                fontSize: "1rem",
                fontWeight: "800",
                letterSpacing: "0.5px",
                boxShadow: "0 4px 15px rgba(118, 75, 162, 0.3)",
                transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
                position: "relative",
                overflow: "hidden"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-3px) scale(1.05)";
                e.currentTarget.style.boxShadow = "0 8px 25px rgba(118, 75, 162, 0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0) scale(1)";
                e.currentTarget.style.boxShadow = "0 4px 15px rgba(118, 75, 162, 0.3)";
              }}
            >
              <span style={{ fontSize: "1.5rem", color: "#ffd700", marginRight: "2px" }}>+</span>
              <span style={{ color: "#ffffff" }}>Sell</span>
            </button>

            {/* Icons (Wishlist & Chat) */}
            <div className="d-flex align-items-center ms-4 gap-3">
              <div
                title="Wishlist"
                style={{
                  fontSize: "1.4rem",
                  cursor: "pointer",
                  transition: "transform 0.2s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.15)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
                onClick={() => navigate("/profile", { state: { section: 'wishlist' } })}
              >
                ❤️
              </div>
              <div
                title="Messages"
                style={{
                  fontSize: "1.4rem",
                  cursor: "pointer",
                  transition: "transform 0.2s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.15)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
                onClick={() => navigate("/messages")}
              >
                💬
              </div>
            </div>

            {/* Profile Icon */}
            <div
              title="Profile"
              style={{
                width: "46px",
                height: "46px",
                marginLeft: "20px",
                borderRadius: "50%",
                backgroundColor: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                border: "2px solid #e1e4e8",
                overflow: "hidden",
                boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
                transition: "all 0.3s ease"
              }}
              onClick={() => setShowDropdown(!showDropdown)}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#764ba2";
                e.currentTarget.style.transform = "scale(1.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e1e4e8";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              <img
                src={user?.profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                alt="Profile"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            {/* Dropdown Menu */}
            {showDropdown && (
              <div 
                className="position-absolute shadow-lg rounded-3 bg-white border"
                style={{ 
                  top: "60px", 
                  right: "0", 
                  width: "240px", 
                  zIndex: 1000,
                  overflow: "hidden",
                  animation: "fadeIn 0.2s ease-out"
                }}
              >
                <style>
                  {`
                    @keyframes fadeIn {
                      from { opacity: 0; transform: translateY(-10px); }
                      to { opacity: 1; transform: translateY(0); }
                    }
                    .dropdown-item-custom {
                      padding: 12px 20px;
                      cursor: pointer;
                      transition: all 0.2s;
                      color: #2c3e50;
                      text-decoration: none;
                      display: block;
                      font-size: 1rem;
                      font-weight: 500;
                    }
                    .dropdown-item-custom:hover {
                      background-color: #f8f9fa;
                      padding-left: 25px;
                      color: #764ba2;
                    }
                  `}
                </style>
                <div className="dropdown-item-custom" onClick={() => handleNav("/")}>
                  🏠 Home
                </div>
                <div className="dropdown-item-custom" onClick={() => {
                  navigate("/profile", { state: { section: 'profile' } });
                  setShowDropdown(false);
                }}>
                  👤 View Profile
                </div>
                <div className="dropdown-item-custom" onClick={() => {
                   navigate("/profile", { state: { section: 'sell' } });
                   setShowDropdown(false);
                }}>
                  💰 Start selling
                </div>
                <div className="dropdown-item-custom" onClick={() => {
                   navigate("/profile", { state: { section: 'listings' } });
                   setShowDropdown(false);
                }}>
                  📋 My listings
                </div>
                <hr className="m-0 text-muted opacity-25" />
                <div className="dropdown-item-custom text-danger fw-bold" onClick={logoutHandler}>
                  🚪 Logout
                </div>
              </div>
            )}
          </>
        ) : (
          <button
            className="btn btn-primary rounded-pill fw-bold px-4 py-2"
            onClick={() => navigate("/login")}
            style={{
              background: "linear-gradient(90deg, #4b6cb7 0%, #182848 100%)",
              border: "none"
            }}
          >
            Login
          </button>
        )}

      </div>
    </div>
  );
}