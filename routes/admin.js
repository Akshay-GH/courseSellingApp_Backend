// ### Admin Routes:
// - POST /admin/signup
//   Description: Creates a new admin account.
//   Input Body: { username: 'admin', password: 'pass' }
//   Output: { message: 'Admin created successfully' }
// - POST /admin/courses
//   Description: Creates a new course.
//   Input: Headers: { 'username': 'username', 'password': 'password' }, Body: { title: 'course title', description: 'course description', price: 100, imageLink: 'https://linktoimage.com' }
//   Output: { message: 'Course created successfully', courseId: "new course id" }
// - GET /admin/courses
//   Description: Returns all the courses.
//   Input: Headers: { 'username': 'username', 'password': 'password' }
//   Output: { courses: [ { id: 1, title: 'course title', description: 'course description', price: 100, imageLink: 'https://linktoimage.com', published: true }, ... ] }

const { Router } = require("express");
const adminMiddleware = require("../middleware/admin");
const router = Router();
const { Admin, Course } = require("../db/index.js");
const jwt = require("jsonwebtoken");
const { Secret_key } = require("../config.js");
const bcrypt = require("bcrypt");
const { userAdminSchema, courseSchema } = require("../db/zodSchema.js");
// Admin Routes
router.post("/signin", async (req, res) => {
  const { username, password } = req.body;
  const result = userAdminSchema.safeParse(req.body);
  if (!result.success) {
    return res
      .status(400)
      .json({ message: "Invalid input", errors: result.error.errors });
  }

  try {
    // Check if user exists with the provided credentials
    const admin = await Admin.findOne({
      username: username,
    });

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (isPasswordValid) {
      // User found - generate token and send success response
      const token = jwt.sign({ username }, Secret_key, { expiresIn: "24h" });
      res.json({
        message: "Signed in successfully",
        token: token,
      });
    } else {
      // User not found or incorrect password
      res.status(401).json({
        message: "Invalid username or password",
      });
    }
  } catch (error) {
    res.status(500).json({
      message: "Error signing in",
    });
  }
});
router.post("/signup", async (req, res) => {
  // Implement admin signup logic
  const { username, password } = req.body;
  const result = userAdminSchema.safeParse(req.body);
  if (!result.success) {
    return res
      .status(400)
      .json({ message: "Invalid input", errors: result.error.errors });
  }
  try {
    const result = userAdminSchema.safeParse(req.body);
    if (!result.success) {
      return res
        .status(400)
        .json({ message: "Invalid input", errors: result.error.errors });
    }
    // Use environment variable for salt rounds
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
    const hashPass = await bcrypt.hash(password, saltRounds);
    const newAdmin = await Admin.create({ username, password: hashPass });
    res.status(201).json({ message: "Admin created successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error creating admin" });
  }
});

router.post("/courses", adminMiddleware, async (req, res) => {
  // Implement course creation logic
  const result = courseSchema.safeParse(req.body);
  if (!result.success) {
    return res
      .status(400)
      .json({ message: "Invalid input", errors: result.error.errors });
  }
  try {
    const course = await Course.create(req.body);
    res
      .status(201)
      .json({ message: "Course created successfully", courseId: course._id });
  } catch (error) {
    res.status(500).json({ message: "Error creating course" });
  }
});

router.get("/courses", adminMiddleware, async (req, res) => {
  // Implement fetching all courses logic
  try {
    const courses = await Course.find();

    res.status(200).json({ courses: courses });
  } catch (error) {
    res.status(500).json({ message: "Error fetching courses" });
  }
});

module.exports = router;
