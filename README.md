# Course Management API

A REST API for managing courses on a Udemy-style platform, built with **Express**, **MongoDB Atlas** and **Mongoose**, with the routes split into an **Express Router**. It includes a small web page for adding, enrolling in and deleting courses.

CSE343 Web Development, Lab 9, Ain Shams University. By Marwan Hefny.

## Run it

You need Node.js 20.19 or newer (check with `node -v`) and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

1. Download the project and install the packages:

   ```bash
   git clone https://github.com/mhefnyyy/Lab-9-Course-Management-API.git
   cd Lab-9-Course-Management-API
   npm install
   ```

2. Copy `.env.example` to a new file named `.env`, then replace the placeholders in `MONGO_URI` with your own Atlas user, password and cluster address.
3. In Atlas, add your current IP address under **Network Access**.
4. Start it:

   ```bash
   npm run seed    # optional: deletes all courses, then adds 6 sample ones
   npm start       # or "npm run dev" to restart on every save
   ```

5. Open http://localhost:3000 for the web page, or send requests with Postman.

`.env` holds your database password. It is listed in `.gitignore`, so it is never committed.

## Endpoints

| Method | URL | What it does | Mongoose function |
|---|---|---|---|
| GET | `/courses` | Get all courses | `Course.find()` |
| GET | `/courses?category=Design` | Get courses in one category | `Course.find({ category })` |
| GET | `/courses/:id` | Get one course | `Course.findById(id)` |
| POST | `/courses` | Create a course | `Course.create(data)` |
| PUT | `/courses/:id` | Update the fields you send | `Course.updateOne(filter, update)` |
| DELETE | `/courses/:id` | Delete a course | `Course.deleteOne(filter)` |
| PATCH | `/courses/:id/enroll` | Bonus: add 1 enrolled student | `updateOne` with `$inc` |

Example body for `POST /courses`:

```json
{
  "title": "Express Routers Deep Dive",
  "description": "Middleware, routers and MongoDB in practice.",
  "instructor": "Marwan Hefny",
  "price": 15,
  "category": "Web Development"
}
```

`enrolledStudents` is optional and defaults to `0`.

Errors come back as JSON:

| Status | When |
|---|---|
| 400 | Missing or invalid fields, negative price, bad id, broken JSON |
| 404 | No course with that id, or an unknown route |
| 415 | The body is not JSON (in Postman choose Body -> raw -> JSON) |

## Testing with Postman

Import `Lab9-Courses.postman_collection.json` into Postman, then run the **CRUD (run in order)** folder. The create request saves the new course id into `{{courseId}}`, so the next requests use it automatically. The **Error cases** folder checks the 400 responses.

## Project structure

```
server.js          app setup, middleware, mounts the router, connects to MongoDB
routes/courses.js  the /courses router: all CRUD endpoints
models/Course.js   the Course schema and model
public/            static page (index.html, style.css, script.js)
seed.js            inserts sample courses
.env.example       template for .env (MONGO_URI and PORT)
```

## Where each lab concept is used

- **express.static**: `server.js` serves the `public` folder, so `/`, `/style.css` and `/script.js` need no routes.
- **Application-level middleware**: `express.json()` and the request logger in `server.js`.
- **Router-level middleware**: `router.use(...)` in `routes/courses.js` rejects non-JSON bodies.
- **Route middleware**: `validateId` checks `:id` before the database is queried.
- **Router**: `routes/courses.js` is mounted with `app.use("/courses", coursesRouter)`.
- **Schema and model**: `models/Course.js` (required fields, `min: 0`, default `0`, timestamps).
- **CRUD**: `create`, `find`, `findById`, `updateOne`, `deleteOne` (plus `deleteMany` in `seed.js`).
