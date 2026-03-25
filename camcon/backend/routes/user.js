const express = require('express');
const { registerUser, loginUser, updateUserProfile, toggleWishlist, getWishlist, addToWishlist, removeFromWishlist } = require('../controllers/userController');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.put('/profile', updateUserProfile);
router.post('/wishlist/toggle/:productId', toggleWishlist);
router.post('/wishlist/add', addToWishlist);
router.delete('/wishlist/remove/:productId', removeFromWishlist);
router.get('/wishlist', getWishlist);
router.get('/wishlist/:email', getWishlist);

module.exports = router;