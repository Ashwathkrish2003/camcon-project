import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';

const ProfilePage = () => {
  const location = useLocation();
  const [selectedSection, setSelectedSection] = useState(location.state?.section || 'profile');
  const [isEditing, setIsEditing] = useState(false);
  const { user, logout, login } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (location.state?.section) {
        setSelectedSection(location.state.section);
    }
  }, [location.state]);

  // Profile Edit State
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profilePhone, setProfilePhone] = useState(user?.phone || "");
  const [profileDept, setProfileDept] = useState(user?.department || "");
  const [profileYear, setProfileYear] = useState(user?.year || "");
  const [profilePic, setProfilePic] = useState(user?.profilePic || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
        setProfileName(user.name);
        setProfilePhone(user.phone);
        setProfileDept(user.department);
        setProfileYear(user.year);
        setProfilePic(user.profilePic);
    }
  }, [user]);

  const menuItems = [
    { id: 'profile', label: 'View and Edit Profile', icon: '👤' },
    { id: 'sell', label: 'Start Selling', icon: '💰' },
    { id: 'listings', label: 'My Listings', icon: '📋' },
    { id: 'wishlist', label: 'My Wishlist', icon: '❤️' },
    { id: 'help', label: 'Help', icon: '❓' },
  ];

  const [listings, setListings] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);

  // Fetch My Listings
  useEffect(() => {
    if (selectedSection === 'listings' && user?.collegeEmail) {
      const fetchMyListings = async () => {
        setLoading(true);
        try {
          const { data } = await axios.get(`/api/v1/product/my?email=${user.collegeEmail}`);
          setListings(data.products);
          setLoading(false);
        } catch (error) {
          console.error("Error fetching listings:", error);
          setLoading(false);
        }
      };
      fetchMyListings();
    }
  }, [selectedSection, user]);

  // Fetch Wishlist
  useEffect(() => {
    if (selectedSection === 'wishlist' && user?.collegeEmail) {
      const fetchWishlist = async () => {
        setLoading(true);
        try {
          const { data } = await axios.get(`/api/v1/users/wishlist/${user.collegeEmail}`);
          setWishlistItems(data.wishlist || []);
          setLoading(false);
        } catch (error) {
          console.error("Error fetching wishlist:", error);
          setWishlistItems([]);
          setLoading(false);
        }
      };
      fetchWishlist();
    }
  }, [selectedSection, user]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this listing?")) {
      try {
        await axios.delete(`/api/v1/product/${id}`);
        setListings(listings.filter(item => item._id !== id));
      } catch (error) {
        console.error("Delete failed");
      }
    }
  };

  const handleMarkSold = async (id, currentStatus) => {
    try {
      await axios.put(`/api/v1/product/${id}`, { isSold: !currentStatus });
      setListings(listings.map(item => 
        item._id === id ? { ...item, isSold: !currentStatus } : item
      ));
    } catch (error) {
      console.error("Status update failed");
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    try {
      await axios.delete(`/api/v1/users/wishlist/remove/${productId}`, { data: { email: user?.collegeEmail } });
      setWishlistItems(wishlistItems.filter(item => item._id !== productId));
    } catch (error) {
      console.error("Error removing from wishlist");
    }
  };

  const handleProfileImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      setLoading(true);
      const { data } = await axios.post('/api/v1/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setProfilePic(data.url);
      setLoading(false);
    } catch (error) {
      console.error("Upload failed");
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
        const { data } = await axios.put('/api/v1/users/profile', {
            name: profileName,
            phone: profilePhone,
            department: profileDept,
            year: profileYear,
            profilePic: profilePic,
            email: user.collegeEmail
        });
        
        // Update context
        const token = localStorage.getItem('token');
        login(token, data.user);
        
        setIsEditing(false);
        setLoading(false);
        alert("Profile updated successfully!");
    } catch (error) {
        console.error("Update failed");
        setLoading(false);
    }
  };

  const renderContent = () => {
    switch (selectedSection) {
      case 'profile':
        if (isEditing) {
          return (
            <div className="card border-0 shadow-sm p-4 rounded-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold m-0">Edit Profile</h4>
                <button className="btn btn-outline-secondary btn-sm rounded-pill px-3" onClick={() => setIsEditing(false)}>Cancel</button>
              </div>
              <form onSubmit={handleSaveProfile}>
                <div className="mb-4 text-center">
                  <div className="position-relative d-inline-block" onClick={() => document.getElementById('profilePicInput').click()} style={{ cursor: 'pointer' }}>
                    <img 
                      src={profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80"} 
                      alt="Avatar" 
                      style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '4px solid #f8f9fa' }} 
                    />
                    <button type="button" className="btn btn-sm btn-dark position-absolute bottom-0 end-0 rounded-circle" style={{ width: '32px', height: '32px', padding: 0 }}>📷</button>
                  </div>
                  <input id="profilePicInput" type="file" hidden accept="image/*" onChange={handleProfileImageChange} />
                  <p className="text-muted small mt-2">Click to change profile picture</p>
                </div>
                <div className="mb-3">
                  <label className="form-label text-muted small fw-bold text-uppercase">Full Name</label>
                  <input type="text" className="form-control bg-light border-0 py-2" value={profileName} onChange={(e) => setProfileName(e.target.value)} required />
                </div>
                <div className="mb-3">
                  <label className="form-label text-muted small fw-bold text-uppercase">College Email (Read-only)</label>
                  <input type="email" className="form-control bg-light border-0 py-2 text-muted" value={user?.collegeEmail} readOnly />
                </div>
                <div className="mb-3">
                  <label className="form-label text-muted small fw-bold text-uppercase">Phone Number</label>
                  <input type="text" className="form-control bg-light border-0 py-2" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} placeholder="+91 XXX XX XXXX" />
                </div>
                <div className="mb-3">
                  <label className="form-label text-muted small fw-bold text-uppercase">Department</label>
                  <input type="text" className="form-control bg-light border-0 py-2" value={profileDept} onChange={(e) => setProfileDept(e.target.value)} placeholder="e.g. Computer Science" />
                </div>
                <div className="mb-3">
                  <label className="form-label text-muted small fw-bold text-uppercase">Year</label>
                  <select className="form-select bg-light border-0 py-2" value={profileYear} onChange={(e) => setProfileYear(e.target.value)}>
                    <option value="">Select Year</option>
                    <option value="I Year">I Year</option>
                    <option value="II Year">II Year</option>
                    <option value="III Year">III Year</option>
                    <option value="IV Year">IV Year</option>
                  </select>
                </div>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="btn btn-primary px-4 py-2 mt-3 rounded-pill" 
                  style={{ background: "linear-gradient(90deg, #4b6cb7 0%, #182848 100%)", border: "none" }}
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          );
        }
        return (
          <div className="card border-0 shadow-sm p-4 rounded-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="fw-bold m-0">Profile Information</h4>
              <button className="btn btn-primary btn-sm rounded-pill px-4" style={{ background: "linear-gradient(90deg, #4b6cb7 0%, #182848 100%)", border: "none" }} onClick={() => setIsEditing(true)}>
                Edit Profile
              </button>
            </div>
            
            <div className="row g-4 align-items-center">
              <div className="col-md-auto text-center">
                <div style={{ width: '120px', height: '120px', borderRadius: '50%', overflow: 'hidden', border: '4px solid #f8f9fa', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                  <img src={user?.profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </div>
              <div className="col text-center text-md-start">
                <h3 className="fw-bold mb-1">{user?.name || 'User'}</h3>
                <p className="text-primary fw-semibold mb-0">Verified Student</p>
                <p className="text-muted small">Campus Marketplace Member</p>
              </div>
            </div>

            <hr className="my-4 opacity-25" />

            <div className="row g-4">
              {[
                { label: '🧑 Full Name', value: user?.name || 'User' },
                { label: '📧 College Email', value: user?.collegeEmail || 'Not provider' },
                { label: '📱 Phone Number', value: user?.phone || 'Not added' },
                { label: '🏫 Department', value: user?.department || 'Not added' },
                { label: '🎓 Year', value: user?.year || 'Not added' }
              ].map((info, idx) => (
                <div className="col-md-6" key={info.label}>
                  <div className="p-3 bg-light rounded-3 h-100 border border-white shadow-sm">
                    <p className="text-muted small fw-bold text-uppercase mb-2">{info.label}</p>
                    <p className="mb-0 fw-semibold text-dark">{info.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'sell':
        // Start Selling content... (same as before)
        return (
            <div className="card border-0 shadow-sm p-4 rounded-4">
              <div className="text-center py-4">
                <div style={{ fontSize: '4rem' }} className="mb-3">🚀</div>
                <h3 className="fw-bold mb-3">Turn Your Unused Items Into Cash!</h3>
                <p className="text-muted mx-auto mb-4" style={{ maxWidth: '500px' }}>
                  Selling on CamCon is easy and safe. Reach thousands of students directly on your campus.
                </p>
                
                <div className="row g-4 mb-4 text-start">
                  {[
                    { title: "📸 Snap It", desc: "Take clear photos of your item." },
                    { title: "📝 List It", desc: "Add a title, price, and description." },
                    { title: "🤝 Meet Up", desc: "Meet on campus for a safe trade." }
                  ].map(step => (
                    <div className="col-md-4" key={step.title}>
                      <div className="p-3 bg-light rounded-3 border h-100">
                        <h6 className="fw-bold mb-2">{step.title}</h6>
                        <p className="text-muted small mb-0">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
  
                <button 
                  className="btn btn-primary px-5 py-3 rounded-pill fw-bold shadow-lg" 
                  style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", border: "none" }}
                  onClick={() => navigate('/sell')}
                >
                  Start Selling Now
                </button>
              </div>
            </div>
          );
      case 'listings':
        return (
          <div className="card border-0 shadow-sm p-4 rounded-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="fw-bold m-0">My Listings</h4>
              <span className="badge bg-primary rounded-pill px-3 py-2">{listings.length} Total</span>
            </div>
            
            {loading ? (
              <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
            ) : listings.length === 0 ? (
              <div className="text-center py-5">
                <div style={{ fontSize: '3rem' }}>📋</div>
                <p className="text-muted mt-3">You haven't posted any items yet.</p>
              </div>
            ) : (
              <div className="row g-3">
                {listings.map(item => (
                  <div className="col-12" key={item._id}>
                    <div className="d-flex align-items-center p-3 bg-white border rounded-4 hover-shadow transition">
                      <img src={item.image || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=200&q=80"} alt={item.title} className="rounded-3 me-3" style={{ width: '80px', height: '80px', objectFit: 'cover' }} />
                      <div className="flex-grow-1">
                        <h6 className="fw-bold mb-1">{item.title}</h6>
                        <p className="text-primary fw-bold mb-1">₹ {item.price}</p>
                        <span className={`badge ${!item.isSold ? 'bg-success' : 'bg-secondary'} rounded-pill`}>
                          {!item.isSold ? 'Available' : 'Sold'}
                        </span>
                      </div>
                      <div className="d-flex gap-2">
                        <button className="btn btn-sm btn-outline-success rounded-circle" title="Mark Status" onClick={() => handleMarkSold(item._id, item.isSold)}>
                          {item.isSold ? '🔄' : '✅'}
                        </button>
                        <button className="btn btn-sm btn-outline-danger rounded-circle" title="Delete" onClick={() => handleDelete(item._id)}>
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'wishlist':
        return (
          <div className="card border-0 shadow-sm p-4 rounded-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="fw-bold m-0">My Wishlist</h4>
              <span className="badge bg-danger rounded-pill px-3 py-2">{wishlistItems.length} Saved</span>
            </div>
            
            {loading ? (
              <div className="text-center py-5"><div className="spinner-border text-danger"></div></div>
            ) : wishlistItems.length === 0 ? (
              <div className="text-center py-5">
                <div style={{ fontSize: '3rem' }}>❤️</div>
                <p className="text-muted mt-3">Your wishlist is empty. Start exploring!</p>
                <button className="btn btn-outline-danger mt-3 rounded-pill" onClick={() => navigate('/')}>Browse Marketplace</button>
              </div>
            ) : (
              <div className="row g-3">
                {wishlistItems.map(item => (
                  <div className="col-12" key={item._id}>
                    <div className="d-flex align-items-center p-3 bg-white border rounded-4 hover-shadow transition">
                      <img src={item.images && item.images.length > 0 ? (item.images[0].startsWith("/uploads/") ? `http://localhost:5000${item.images[0]}` : item.images[0]) : "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=200&q=80"} alt={item.title} className="rounded-3 me-3" style={{ width: '80px', height: '80px', objectFit: 'cover', cursor: 'pointer' }} onClick={() => navigate(`/product/${item._id}`)} />
                      <div className="flex-grow-1" style={{ cursor: 'pointer' }} onClick={() => navigate(`/product/${item._id}`)}>
                        <h6 className="fw-bold mb-1">{item.title}</h6>
                        <p className="text-primary fw-bold mb-1">₹ {item.price}</p>
                        <span className={`badge ${!item.isSold ? 'bg-success' : 'bg-secondary'} rounded-pill`}>
                          {!item.isSold ? 'Available' : 'Sold'}
                        </span>
                      </div>
                      <div className="d-flex gap-2">
                        <button className="btn btn-sm btn-outline-danger rounded-circle" title="Remove from Wishlist" onClick={() => handleRemoveFromWishlist(item._id)}>
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'help':
        return (
          <div className="card border-0 shadow-sm p-4 rounded-4">
            <h4 className="fw-bold mb-4">Help & Support</h4>
            <div className="accordion accordion-flush" id="helpAccordion">
              {[
                { q: "How do I post a product?", a: "Click 'Start Selling' in the sidebar, fill in your item details, upload photos, and click 'Post'." },
                { q: "How to contact a seller?", a: "Once you find an item you like, click on it to see the seller's contact options (usually their campus email or phone)." },
                { q: "Safety tips for campus trading", a: "Always meet in public campus areas during daylight. Verify the item before paying. Bring a friend if possible." },
                { q: "Contact Support", a: "Email us at support@camcon.edu for any account-related issues." }
              ].map((item, idx) => (
                <div className="accordion-item border-0 mb-3 bg-light rounded-3" key={idx}>
                  <h2 className="accordion-header">
                    <button className="accordion-button collapsed bg-transparent fw-bold" type="button" data-bs-toggle="collapse" data-bs-target={`#collapse${idx}`}>
                      {item.q}
                    </button>
                  </h2>
                  <div id={`collapse${idx}`} className="accordion-collapse collapse" data-bs-parent="#helpAccordion">
                    <div className="accordion-body text-muted small">{item.a}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
      <Navbar />
      <div className="container py-5">
        <div className="row g-4">
          {/* Sidebar */}
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden sticky-top" style={{ top: '100px', zIndex: 10 }}>
              <div className="p-4 text-center bg-white border-bottom">
                <div 
                  className="mx-auto mb-3" 
                  style={{ 
                    width: '80px', 
                    height: '80px', 
                    borderRadius: '50%', 
                    overflow: 'hidden',
                    border: '3px solid #f0f0f0'
                  }}
                >
                  <img 
                    src={user?.profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"} 
                    alt="User" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <h6 className="fw-bold mb-0">{user?.name || 'User'}</h6>
                <p className="text-muted small mb-0">Student</p>
              </div>
              <div className="list-group list-group-flush p-2">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 py-3 d-flex align-items-center gap-3 ${selectedSection === item.id ? 'active bg-primary shadow-sm' : ''}`}
                    style={selectedSection === item.id ? { background: "linear-gradient(90deg, #4b6cb7 0%, #182848 100%)", border: "none", color: 'white' } : {}}
                    onClick={() => setSelectedSection(item.id)}
                  >
                    <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                    <span className="fw-semibold">{item.label}</span>
                  </button>
                ))}
                <button
                  className="list-group-item list-group-item-action border-0 rounded-3 py-3 d-flex align-items-center gap-3 text-danger fw-bold"
                  onClick={logout}
                >
                  <span style={{ fontSize: '1.2rem' }}>🚪</span>
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-md-9">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
