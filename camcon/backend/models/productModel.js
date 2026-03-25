const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    condition: {
        type: String,
        enum: ['New', 'Like New', 'Used'],
        default: 'Used'
    },
    images: {
        type: [String],
        default: []
    },
    sellerName: {
        type: String,
        required: true
    },
    sellerEmail: {
        type: String,
        required: true
    },
    sellerPhone: {
        type: String,
        default: ""
    },
    sellerDepartment: {
        type: String,
        default: ""
    },
    sellerYear: {
        type: String,
        default: ""
    },
    isSold: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);