const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const Portfolio = require("./models/Portfolio");
const defaultPortfolioData = require("./models/defaultPortfolioData");

const seedDB = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI;
    if (!MONGO_URI) {
      throw new Error("MONGO_URI is not set in backend/.env");
    }
    await mongoose.connect(MONGO_URI);

    console.log("Connected to MongoDB. Replacing existing portfolio data...");
    await Portfolio.deleteMany({});

    console.log("Inserting updated portfolio data...");
    await Portfolio.create(defaultPortfolioData);

    console.log("Database seeded successfully!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedDB();
