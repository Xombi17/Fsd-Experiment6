// Test using Postman 

var express = require("express");

var app = express();

// This middleware allows Express to read JSON from request body
app.use(express.json());

// ─── In-memory "database" (just an array) ────────────────────────────────────
// In a real app this would be a database like MongoDB or PostgreSQL
var students = [
  { id: 1, name: "Varad Joshi",   branch: "Computer Engineering", year: 2 },
  { id: 2, name: "Priya Patel",      branch: "Mechanical Engineering", year: 3 },
  { id: 3, name: "Carol Fernandes",branch: "Electronics Engineering", year: 1 },
];

// Helper — find the next available ID
function getNextId() {
  if (students.length === 0) return 1;
  var maxId = students[0].id;
  for (var i = 1; i < students.length; i++) {
    if (students[i].id > maxId) {
      maxId = students[i].id;
    }
  }
  return maxId + 1;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /students — Get ALL students
// ─────────────────────────────────────────────────────────────────────────────
// Example request:  GET http://localhost:3000/students
// Expected response: Array of all student objects
app.get("/students", function (req, res) {
  res.json(students);
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /students/:id — Get ONE student by ID
// ─────────────────────────────────────────────────────────────────────────────
// Example request:  GET http://localhost:3000/students/1
// Expected response: { id: 1, name: "Alice Sharma", ... }
// If not found:     { error: "Student not found" }
app.get("/students/:id", function (req, res) {
  // req.params.id is a string, so convert to number using parseInt
  var id = parseInt(req.params.id);

  // .find() loops through the array and returns the matching student
  var student = students.find(function (s) {
    return s.id === id;
  });

  // If no student matched, send a 404 error
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  res.json(student);
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /students — Add a NEW student
// ─────────────────────────────────────────────────────────────────────────────
// Example request:  POST http://localhost:3000/students
// Request body (JSON):
//   {
//     "name": "David Kaur",
//     "branch": "Civil Engineering",
//     "year": 4
//   }
// Expected response: the newly created student object with its ID
app.post("/students", function (req, res) {
  // Basic validation — check all required fields are present
  if (!req.body.name || !req.body.branch || !req.body.year) {
    return res.status(400).json({ error: "name, branch, and year are required" });
  }

  var newStudent = {
    id:     getNextId(),
    name:   req.body.name,
    branch: req.body.branch,
    year:   req.body.year,
  };

  students.push(newStudent);

  // 201 = "Created" — the standard status code for a successful POST
  res.status(201).json(newStudent);
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /students/:id — UPDATE an existing student (partial update)
// ─────────────────────────────────────────────────────────────────────────────
// Example request:  PATCH http://localhost:3000/students/2
// Request body (JSON) — send ONLY the fields you want to change:
//   { "year": 4 }
// Expected response: the updated student object
app.patch("/students/:id", function (req, res) {
  var id = parseInt(req.params.id);

  var student = students.find(function (s) {
    return s.id === id;
  });

  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  // Only update fields that were actually sent in the request body
  // If a field is missing from req.body, the old value stays unchanged
  if (req.body.name !== undefined)   student.name   = req.body.name;
  if (req.body.branch !== undefined) student.branch = req.body.branch;
  if (req.body.year !== undefined)   student.year   = req.body.year;

  res.json(student);
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /students/:id — DELETE a student
// ─────────────────────────────────────────────────────────────────────────────
// Example request:  DELETE http://localhost:3000/students/3
// Expected response: { message: "Student deleted successfully" }
// If not found:     { error: "Student not found" }
app.delete("/students/:id", function (req, res) {
  var id = parseInt(req.params.id);

  // .findIndex() returns the position of the student in the array (-1 if not found)
  var index = students.findIndex(function (s) {
    return s.id === id;
  });

  if (index === -1) {
    return res.status(404).json({ error: "Student not found" });
  }

  // .splice(index, 1) removes 1 element at that position
  students.splice(index, 1);

  res.json({ message: "Student deleted successfully" });
});

// ─────────────────────────────────────────────────────────────────────────────
// Start the server
// ─────────────────────────────────────────────────────────────────────────────
app.listen(3000, function () {
  console.log("Server is running on http://localhost:3000");
  console.log("");
  console.log("Available routes:");
  console.log("  GET    /students        — get all students");
  console.log("  GET    /students/:id    — get one student");
  console.log("  POST   /students        — add a new student");
  console.log("  PATCH  /students/:id    — update a student");
  console.log("  DELETE /students/:id    — delete a student");
});