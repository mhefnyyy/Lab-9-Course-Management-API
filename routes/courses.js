const express = require("express");
const mongoose = require("mongoose");
const Course = require("../models/Course");

// A router is a mini-app: every path here is relative to where it is mounted.
// server.js mounts it at "/courses", so "/" here means "/courses".
const router = express.Router();

// ----- Router-level middleware (runs only for /courses requests) -----

// POST and PUT need a JSON body. If Postman sends form-data or text by mistake,
// stop early with a clear message instead of crashing later.
router.use((req, res, next) => {
  if ((req.method === "POST" || req.method === "PUT") && !req.is("application/json")) {
    return res
      .status(415)
      .json({ error: "Send the body as JSON (Postman: Body -> raw -> JSON)" });
  }
  next();
});

// Checks that :id looks like a real MongoDB id before we query the database
function validateId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ error: "Invalid course id" });
  }
  next();
}

// Turns Mongoose errors into clear JSON responses
function handleError(res, err) {
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: "Validation failed", details });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ error: `Invalid value for "${err.path}"` });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
}

// ----- CRUD endpoints -----

// READ all: GET /courses   (optional filter: /courses?category=Design)
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }
    const courses = await Course.find(filter);
    res.json(courses);
  } catch (err) {
    handleError(res, err);
  }
});

// READ one: GET /courses/:id
router.get("/:id", validateId, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.json(course);
  } catch (err) {
    handleError(res, err);
  }
});

// CREATE: POST /courses
router.post("/", async (req, res) => {
  try {
    const course = await Course.create(req.body);
    console.log(`Added course: ${course.title}`);
    res.status(201).json(course);
  } catch (err) {
    handleError(res, err);
  }
});

// UPDATE: PUT /courses/:id   (send only the fields you want to change)
router.put("/:id", validateId, async (req, res) => {
  try {
    const { _id, ...updates } = req.body; // never allow changing the id

    // updateOne does NOT return the document, only how many matched/changed
    const result = await Course.updateOne({ _id: req.params.id }, updates, {
      runValidators: true, // apply the schema rules to updates too
    });
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Course not found" });
    }

    const course = await Course.findById(req.params.id); // fetch the updated version
    console.log(`Edited course: ${course.title}`);
    res.json(course);
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE: DELETE /courses/:id
router.delete("/:id", validateId, async (req, res) => {
  try {
    const result = await Course.deleteOne({ _id: req.params.id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Course not found" });
    }
    console.log(`Deleted course ${req.params.id}`);
    res.json({ message: "Course deleted" });
  } catch (err) {
    handleError(res, err);
  }
});

// BONUS: PATCH /courses/:id/enroll   (adds 1 to enrolledStudents)
router.patch("/:id/enroll", validateId, async (req, res) => {
  try {
    const result = await Course.updateOne(
      { _id: req.params.id },
      { $inc: { enrolledStudents: 1 } }
    );
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Course not found" });
    }
    const course = await Course.findById(req.params.id);
    res.json(course);
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;
