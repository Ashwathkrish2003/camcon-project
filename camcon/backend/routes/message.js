const express = require('express');
const { sendMessage, getMessages, getConversations } = require('../controllers/messageController');

const router = express.Router();

router.post('/', sendMessage);
router.get('/', getMessages);
router.get('/conversations/:email', getConversations);

module.exports = router;
