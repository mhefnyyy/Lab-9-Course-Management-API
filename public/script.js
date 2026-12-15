const list = document.getElementById("courses");
const statusText = document.getElementById("status");
const countText = document.getElementById("count");
const filter = document.getElementById("filter");
const form = document.getElementById("course-form");
const formError = document.getElementById("form-error");

// READ: load courses (optionally filtered by category)
async function loadCourses() {
  const category = filter.value;
  const url = category ? `/courses?category=${encodeURIComponent(category)}` : "/courses";

  try {
    const res = await fetch(url);
    const courses = await res.json();
    renderCourses(courses);
  } catch (err) {
    statusText.textContent = "Could not load courses. Is the server running?";
  }
}

function renderCourses(courses) {
  list.innerHTML = "";
  countText.textContent = `(${courses.length})`;
  statusText.textContent = courses.length ? "" : "No courses yet. Add one above or run npm run seed.";

  for (const course of courses) {
    const card = document.createElement("article");
    card.className = "card";

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = course.category;

    const title = document.createElement("h3");
    title.textContent = course.title;

    const instructor = document.createElement("p");
    instructor.textContent = `by ${course.instructor}`;

    const description = document.createElement("p");
    description.textContent = course.description;

    const meta = document.createElement("div");
    meta.className = "meta";
    const price = document.createElement("span");
    price.className = "price";
    price.textContent = `$${Number(course.price).toFixed(2)}`;
    const students = document.createElement("span");
    students.textContent = `${course.enrolledStudents} students`;
    meta.append(price, students);

    const actions = document.createElement("div");
    actions.className = "actions";
    const enrollBtn = document.createElement("button");
    enrollBtn.textContent = "Enroll student";
    enrollBtn.addEventListener("click", () => enroll(course._id));
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => removeCourse(course._id, course.title));
    actions.append(enrollBtn, deleteBtn);

    card.append(tag, title, instructor, description, meta, actions);
    list.append(card);
  }
}

// CREATE: send the form as JSON
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formError.textContent = "";

  const data = Object.fromEntries(new FormData(form));
  data.price = Number(data.price);

  const res = await fetch("/courses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await res.json();

  if (!res.ok) {
    formError.textContent = body.details ? body.details.join(", ") : body.error;
    return;
  }
  form.reset();
  loadCourses();
});

// UPDATE (bonus endpoint): add one enrolled student
async function enroll(id) {
  await fetch(`/courses/${id}/enroll`, { method: "PATCH" });
  loadCourses();
}

// DELETE
async function removeCourse(id, title) {
  if (!confirm(`Delete "${title}"?`)) return;
  await fetch(`/courses/${id}`, { method: "DELETE" });
  loadCourses();
}

filter.addEventListener("change", loadCourses);
loadCourses();
