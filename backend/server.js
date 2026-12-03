require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// register api routes
const listingRoutes = require("./routes/Listings");

const app = express();
// run on 5001 for mac due to airtunes hijacking port 5000
const PORT = process.env.PORT || 5001;
app.use(cors());
app.use(express.json());
app.use("/api/listings", listingRoutes);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URL);

// Define routes and middleware
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});