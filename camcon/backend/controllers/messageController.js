const Message = require('../models/Message');

exports.sendMessage = async (req, res) => {
    try {
        const { senderEmail, receiverEmail, productId, text } = req.body;
        
        if (!senderEmail || !receiverEmail || !productId || !text) {
            return res.status(400).json({ success: false, message: "Missing required fields" });
        }

        const message = await Message.create({
            senderEmail,
            receiverEmail,
            productId,
            text
        });

        res.status(201).json({ success: true, message });
    } catch (error) {
        console.error("Message send error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.getMessages = async (req, res) => {
    try {
        const { user1, user2, productId } = req.query;

        const messages = await Message.find({
            productId,
            $or: [
                { senderEmail: user1, receiverEmail: user2 },
                { senderEmail: user2, receiverEmail: user1 }
            ]
        }).sort({ createdAt: 1 });

        res.json({ success: true, messages });
    } catch (error) {
        console.error("Fetch messages error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.getConversations = async (req, res) => {
    try {
        const { email } = req.params;

        // Find all unique product & user pairs where this user was a sender or receiver
        const messages = await Message.find({
            $or: [{ senderEmail: email }, { receiverEmail: email }]
        }).populate('productId', 'title images');

        // Group by product and the other person's email
        const conversationsMap = {};
        
        messages.forEach(msg => {
            if(!msg.productId) return; // if product deleted
            
            const otherEmail = msg.senderEmail === email ? msg.receiverEmail : msg.senderEmail;
            const convId = `${msg.productId._id}_${otherEmail}`;

            if (!conversationsMap[convId] || conversationsMap[convId].createdAt < msg.createdAt) {
                conversationsMap[convId] = {
                    productId: msg.productId,
                    otherEmail: otherEmail,
                    lastMessage: msg.text,
                    createdAt: msg.createdAt
                };
            }
        });

        const conversations = Object.values(conversationsMap).sort((a,b) => b.createdAt - a.createdAt);

        res.json({ success: true, conversations });
    } catch (error) {
        console.error("Get conversations error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
