const { getProducts, getSingleProduct, createProduct, updateProduct, deleteProduct, getMyProducts } = require('../controllers/productController');
//const { protect } = require("../middleware/authMiddleware");
const express = require('express');
const router = express.Router();

router.route('/products').get(getProducts);
router.route('/product/my').get(getMyProducts);
router.route('/product/:id').get(getSingleProduct).put(updateProduct).delete(deleteProduct);
router.route('/product/new').post(createProduct);

module.exports = router;