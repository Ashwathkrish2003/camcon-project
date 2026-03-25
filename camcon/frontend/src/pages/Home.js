import Navbar from "../components/Navbar";
import { useContext, useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

export default function Home() {
  const { isLoggedIn } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [showAllCategories, setShowAllCategories] = useState(false);

  // 🔒 Protect Home Page
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
    }
  }, [navigate]);

  // Fetch products with search/category params
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const queryParams = new URLSearchParams(location.search);
        const keyword = queryParams.get("keyword");
        const category = queryParams.get("category");
        
        const params = new URLSearchParams();
        if (keyword) params.append("keyword", keyword);
        if (category) params.append("category", category);
        
        const url = `/api/v1/products?${params.toString()}`;
        const { data } = await axios.get(url);
        setProducts(data.products);
      } catch (error) {
        console.log(error);
      }
    };

    if (isLoggedIn || localStorage.getItem("token")) {
      fetchProducts();
    }
  }, [isLoggedIn, location.search]);

  // Categories
  const allCategories = [
    { name: "Books", image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=200&q=80" },
    { name: "Study Materials", image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=200&q=80" },
    { name: "Lab Equipment", image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=200&q=80" },
    { name: "Sports", image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=200&q=80" },
    { name: "Fashion", image: "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=200&q=80" },
    { name: "Bags", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=200&q=80" },
    { name: "Music", image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=200&q=80" },
    { name: "Electronics", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=200&q=80" },
    { name: "Mobiles", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=200&q=80" },
    { name: "Laptops", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=200&q=80" },
    { name: "Hostel Essentials", image: "https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&w=200&q=80" },
    { name: "Furniture", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=200&q=80" },
    { name: "Gaming", image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=200&q=80" },
    { name: "Vehicles", image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=200&q=80" },
    { name: "Others", image: "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=200&q=80" },
  ];

  const displayedCategories = showAllCategories ? allCategories : allCategories.slice(0, 12);

  return (
    <div style={{ backgroundColor: "#f8f9fa", minHeight: "100vh", paddingBottom: "50px" }}>
      <Navbar />

      {/* Banner */}
      <div className="container mt-4">
        <div
          className="rounded-4 overflow-hidden shadow-sm position-relative d-flex align-items-center justify-content-center"
          style={{
            height: "250px",
            background: "url('/college.jpg') center/cover no-repeat",
            color: "white"
          }}
        >
          <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.5)" }}></div>

          <div className="text-center p-4 position-relative">
            <h1 className="fw-bold mb-3">Welcome to CamCon</h1>
            <p className="lead mb-0">Discover the best deals from students on your campus.</p>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="container mt-5">
        <h4 className="fw-bold mb-4">Categories</h4>

        <div className="row row-cols-4 row-cols-md-6 g-3">
          {displayedCategories.map((cat, idx) => {
            const isSelected = new URLSearchParams(location.search).get("category") === cat.name;
            return (
              <div className="col" key={idx} onClick={() => {
                const params = new URLSearchParams(location.search);
                params.set("category", cat.name);
                navigate(`/?${params.toString()}`);
              }} style={{ cursor: "pointer" }}>
                <div 
                  className={`text-center bg-white shadow-sm p-2 rounded hover-lift transition ${isSelected ? 'border border-2 border-primary' : ''}`}
                  style={isSelected ? { transform: "scale(1.05)", boxShadow: "0 4px 15px rgba(75, 108, 183, 0.2)" } : {}}
                >
                  <img src={cat.image} alt={cat.name} style={{ width: "100%", height: "80px", objectFit: "cover", borderRadius: "8px" }} />
                  <div className={`mt-2 fw-semibold ${isSelected ? 'text-primary' : 'text-dark'}`} style={{ fontSize: "0.85rem" }}>{cat.name}</div>
                </div>
              </div>
            );
          })}
        </div>

        {allCategories.length > 12 && (
          <div className="text-center mt-4">
            <button
              className="btn btn-outline-primary"
              onClick={() => setShowAllCategories(!showAllCategories)}
            >
              {showAllCategories ? "Show Less" : "Show All Categories"}
            </button>
          </div>
        )}
      </div>

      {/* Latest Products */}
      <div className="container mt-5">
        <h4 className="fw-bold mb-3">Latest Products</h4>

        {products.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: "3rem" }}>🔍</div>
            <h5 className="mt-3 fw-bold text-muted">No products found</h5>
            <p className="text-muted">Try adjusting your search or category filters.</p>
            <button className="btn btn-primary rounded-pill mt-2" onClick={() => navigate('/')}>Clear Filters</button>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-md-4 g-4">
            {products.map((product) => (
              <div className="col" key={product._id}>
                <Link to={`/product/${product._id}`} className="text-decoration-none">
                  <div className="card h-100 shadow-sm">
                    <img
                      src={
                        product.images && product.images.length > 0
                          ? product.images[0].startsWith("/uploads/")
                            ? `http://localhost:5000${product.images[0]}`
                            : product.images[0]
                          : "https://via.placeholder.com/300x200?text=No+Image"
                      }
                      className="card-img-top"
                      alt={product.title}
                      style={{ height: "200px", objectFit: "cover" }}
                    />
                    <div className="card-body">
                      <h6 className="fw-bold text-dark">{product.title}</h6>
                      <p className="text-muted small">{product.description}</p>
                      <h5 className="text-primary fw-bold">₹ {product.price}</h5>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}