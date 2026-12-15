require("dotenv").config({ quiet: true }); // loads MONGO_URI and PORT from .env
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const coursesRouter = require("./routes/courses");

const app = express();
const PORT = process.env.PORT || 3000;

// ----- Application-level middleware (runs for every request) -----

// Built-in: turns a JSON body into req.body
app.use(express.json());

// Custom logger: prints every request, then passes control on with next()
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Built-in: serves everything in /public (index.html, style.css, script.js)
app.use(express.static(path.join(__dirname, "public")));

// ----- Routers -----
app.use("/courses", coursesRouter);

// Any route that didn't match above
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Error handler (4 arguments). Catches broken JSON bodies and unexpected errors.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Body is not valid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

// ----- Connect to MongoDB first, then start the server -----
async function start() {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing. Put it in a file named exactly .env (not .env.example).");
    process.exit(1);
  }

  try {
    // dbName picks the database, even if the link has nothing after ".net/"
    await mongoose.connect(process.env.MONGO_URI, { dbName: "coursesDB" });
    console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`);

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Could not connect to MongoDB:", err.message);
    console.error("Check MONGO_URI in .env and that your IP is allowed in Atlas -> Network Access.");
    process.exit(1);
  }
}

start();
