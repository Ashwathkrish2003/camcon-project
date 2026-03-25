const userRoutes = require('./routes/user');
const authRoutes = require("./routes/authRoutes");
const uploadRoutes = require("./routes/upload");
const express = require('express');
const app = express();
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');
const connectDatabase = require('./config/connectDatabase');
dotenv.config({path: path.join(__dirname, 'config', 'config.env')})

const products = require('./routes/product');

connectDatabase();

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(cors());
app.use('/api/v1/',products);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/users', userRoutes);
const messages = require('./routes/message');
app.use('/api/v1/messages', messages); // Added this line


if (process.env.NODE_ENV == 'production') {
    app.use(express.static(path.join(__dirname, '..', 'frontend',  'build')));
    app.get('*', (req, res) => {
        res.sendFile(path.resolve(__dirname, '..', 'frontend', 'build', 'index.html'))
    });
}

app.listen(process.env.PORT, () => {
    console.log(`Server listening to Port ${process.env.PORT} in ${process.env.NODE_ENV}`)
});