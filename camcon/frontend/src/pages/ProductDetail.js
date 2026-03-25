import { useContext, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import { AuthContext } from "../context/AuthContext";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const [isInWishlist, setIsInWishlist] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`/api/v1/product/${id}`);
        setProduct(data.product);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching product:", error);
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  useEffect(() => {
    const checkWishlist = async () => {
      if (user && id) {
        try {
          const { data } = await axios.get(`/api/v1/users/wishlist/${user.collegeEmail}`);
          const found = data.wishlist.some(item => item._id === id);
          setIsInWishlist(found);
        } catch (error) {
          console.error("Error checking wishlist:", error);
        }
      }
    };
    checkWishlist();
  }, [user, id]);

  const handleAddToWishlist = async () => {
    if (!user) {
      alert("Please login to add to wishlist");
      return;
    }
    try {
      if (isInWishlist) {
        await axios.delete(`/api/v1/users/wishlist/remove/${product._id}`, { data: { email: user.collegeEmail } });
        setIsInWishlist(false);
        alert("Removed from wishlist!");
      } else {
        await axios.post(`/api/v1/users/wishlist/add`, { email: user.collegeEmail, productId: product._id });
        setIsInWishlist(true);
        alert("Added to wishlist!");
      }
    } catch (error) {
      console.error("Error updating wishlist");
      alert("Failed to update wishlist");
    }
  };

  if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;
  if (!product) return <div className="text-center mt-5"><h4>Product not found</h4><button className="btn btn-primary mt-3" onClick={() => navigate('/')}>Back Home</button></div>;

  const validImages = product.images && product.images.length > 0 ? product.images : ["https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80"];

  return (
    <div style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <Navbar />
      <div className="container py-5">
        <div className="row g-5">
          {/* Product Image Gallery */}
          <div className="col-md-6">
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-3">
              <img 
                src={validImages[currentImageIdx].startsWith("/uploads/") ? `http://localhost:5000${validImages[currentImageIdx]}` : validImages[currentImageIdx]}
                alt={product.title} 
                className="img-fluid w-100"
                style={{ minHeight: "400px", maxHeight: "450px", objectFit: "cover" }}
              />
            </div>
            {validImages.length > 1 && (
              <div className="d-flex gap-2 overflow-auto pb-2">
                {validImages.map((img, idx) => (
                  <img 
                    key={idx}
                    src={img.startsWith("/uploads/") ? `http://localhost:5000${img}` : img}
                    alt="Thumbnail"
                    onClick={() => setCurrentImageIdx(idx)}
                    className={`rounded-3 ${idx === currentImageIdx ? 'border border-2 border-primary' : ''}`}
                    style={{ width: "80px", height: "80px", objectFit: "cover", cursor: "pointer", opacity: idx === currentImageIdx ? 1 : 0.6 }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="col-md-6">
            <div className="p-4 bg-white rounded-4 shadow-sm h-100">
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                  <li className="breadcrumb-item"><a href="/" className="text-decoration-none text-muted">Home</a></li>
                  <li className="breadcrumb-item active">{product.category}</li>
                </ol>
              </nav>

              <h1 className="fw-bold mb-2" style={{ color: "#2c3e50" }}>{product.title}</h1>
              <div className="d-flex align-items-center mb-3 text-muted small">
                <span className="badge bg-secondary me-2">{product.condition || 'Used'}</span>
                <span>Posted on {new Date(product.createdAt).toLocaleDateString()}</span>
              </div>
              <h2 className="text-primary fw-bold mb-4">₹ {product.price}</h2>
              
              <div className="mb-4">
                <h6 className="fw-bold text-muted small text-uppercase">Description</h6>
                <p className="text-muted lead" style={{ fontSize: "1rem" }}>{product.description}</p>
              </div>

              <div className="p-3 bg-light rounded-3 mb-4 border border-white shadow-sm">
                <div className="d-flex align-items-center">
                  <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: "45px", height: "45px", fontSize: "1.2rem" }}>
                    👤
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0">{product.sellerName}</h6>
                    <p className="text-muted small mb-0">Seller • {product.sellerEmail}</p>
                    {product.sellerDepartment && <p className="text-muted small mb-0">Dept: {product.sellerDepartment}</p>}
                    {product.sellerYear && <p className="text-muted small mb-0">Year: {product.sellerYear}</p>}
                    {product.sellerPhone && <p className="text-muted small mb-0 mt-1">📞 {product.sellerPhone}</p>}
                  </div>
                </div>
              </div>

              <div className="d-grid gap-2">
                {user?.collegeEmail !== product.sellerEmail && (
                  <button 
                    className={`btn ${isInWishlist ? 'btn-danger' : 'btn-outline-danger'} py-2 rounded-pill fw-bold mb-2`}
                    onClick={handleAddToWishlist}
                  >
                    {isInWishlist ? '❤️ In Wishlist' : '🤍 Add to Wishlist'}
                  </button>
                )}
                {user?.collegeEmail !== product.sellerEmail && (
                  <div className="d-flex gap-2">
                    <button 
                      className="btn btn-primary py-3 rounded-pill fw-bold shadow-sm flex-grow-1"
                      style={{ background: "linear-gradient(90deg, #4b6cb7 0%, #182848 100%)", border: "none" }}
                      onClick={() => {
                        if(!user) { alert("Please login to chat"); return; }
                        navigate(`/messages?seller=${product.sellerEmail}&product=${product._id}`);
                      }}
                    >
                      💬 Chat with Seller
                    </button>
                    {product.sellerPhone && (
                      <a 
                        href={`tel:${product.sellerPhone}`}
                        className="btn btn-outline-success py-3 rounded-pill fw-bold shadow-sm flex-grow-1"
                        title="Call Seller"
                      >
                        📞 Call {product.sellerPhone}
                      </a>
                    )}
                  </div>
                )}
                <button className="btn btn-outline-secondary py-3 rounded-pill" onClick={() => navigate('/')}>
                  Back to Marketplace
                </button>
              </div>

              <div className="mt-4 pt-4 border-top">
                <div className="d-flex align-items-center gap-2 text-muted small">
                  <span>🛡️ Campus Safety Tip: Always meet in public university areas.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
