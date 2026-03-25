const ProductModel = require('../models/productModel');
const User = require('../models/User');

// Get Products (with Search & Category Filter)
exports.getProducts = async (req, res) => {
  try {
    const { keyword, category } = req.query;
    let query = {};

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } }
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    const products = await ProductModel.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching products"
    });
  }
};

// Get Single Product
exports.getSingleProduct = async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    // Fetch seller details from User model (for department, year info)
    const seller = await User.findOne({ collegeEmail: product.sellerEmail }).lean();
    if (seller) {
        product.sellerDepartment = seller.department;
        product.sellerYear = seller.year;
        // Optionally update phone if user changed it in profile
        product.sellerPhone = seller.phone || product.sellerPhone;
    }

    res.json({
      success: true,
      product
    });

  } catch (error) {
    res.status(404).json({
      success: false,
      message: "Product not found"
    });
  }
};

// Create Product
exports.createProduct = async (req, res) => {
  try {
    const product = await ProductModel.create({
      title: req.body.title,
      price: req.body.price,
      description: req.body.description,
      category: req.body.category,
      condition: req.body.condition || 'Used',
      sellerName: req.body.sellerName,
      sellerEmail: req.body.sellerEmail,
      sellerPhone: req.body.sellerPhone || "",
      sellerDepartment: req.body.sellerDepartment || "",
      sellerYear: req.body.sellerYear || "",
      images: req.body.images && req.body.images.length > 0
        ? req.body.images
        : ["https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80"]
    });

    res.status(201).json({
      success: true,
      product
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error creating product"
    });
  }
};

// Update Product (Mark as Sold / Edit)
exports.updateProduct = async (req, res) => {
  try {
    let product = await ProductModel.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    product = await ProductModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating product" });
  }
};

// Delete Product
exports.deleteProduct = async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    await product.deleteOne();

    res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting product" });
  }
};

// Get My Products (for Dashboard)
exports.getMyProducts = async (req, res) => {
  try {
    // Note: In a real app we'd filter by req.user.email from auth middleware
    // For now, we'll assume the client sends the email or we filter by a mock email
    const { email } = req.query;
    const products = await ProductModel.find({ sellerEmail: email }).sort({ createdAt: -1 });

    res.json({
      success: true,
      products
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching your products" });
  }
};