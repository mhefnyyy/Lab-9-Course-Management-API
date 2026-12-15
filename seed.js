// Fills the database with sample courses for testing.
// Run with: npm run seed   (this deletes the old courses first)
require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const Course = require("./models/Course");

const sampleCourses = [
  {
    title: "Node.js & Express from Scratch",
    description: "Build REST APIs with Node.js, Express, routers and middleware.",
    instructor: "Omar Khaled",
    price: 49.99,
    category: "Web Development",
    enrolledStudents: 1240,
  },
  {
    title: "MongoDB for Beginners",
    description: "Documents, collections, Mongoose schemas and CRUD operations.",
    instructor: "Sara Adel",
    price: 39.99,
    category: "Web Development",
    enrolledStudents: 860,
  },
  {
    title: "UI Design Fundamentals with Figma",
    description: "Layouts, typography, color and prototyping in Figma.",
    instructor: "Mariam Tarek",
    price: 29.99,
    category: "Design",
    enrolledStudents: 2100,
  },
  {
    title: "Logo & Brand Identity Design",
    description: "Design memorable logos and a full brand style guide.",
    instructor: "Youssef Nabil",
    price: 34.99,
    category: "Design",
    enrolledStudents: 540,
  },
  {
    title: "Social Media Marketing Basics",
    description: "Plan content, grow an audience and read your analytics.",
    instructor: "Nour Hassan",
    price: 19.99,
    category: "Marketing",
    enrolledStudents: 3150,
  },
  {
    // no enrolledStudents here -> the schema default (0) is used
    title: "SEO for Small Businesses",
    description: "Get found on Google with keywords, on-page SEO and backlinks.",
    instructor: "Ahmed Samir",
    price: 24.99,
    category: "Marketing",
  },
];

async function seed() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing. Put it in a file named exactly .env (not .env.example).");
    }
    await mongoose.connect(process.env.MONGO_URI, { dbName: "coursesDB" });
    await Course.deleteMany({});
    const created = await Course.create(sampleCourses);
    console.log(`Inserted ${created.length} sample courses into "${mongoose.connection.name}"`);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
