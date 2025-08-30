// - POST /users/signup
//   Description: Creates a new user account.
//   Input: { username: 'user', password: 'pass' }
//   Output: { message: 'User created successfully' }
// - GET /users/courses
//   Description: Lists all the courses.
//   Input: Headers: { 'username': 'username', 'password': 'password' }
//   Output: { courses: [ { id: 1, title: 'course title', description: 'course description', price: 100, imageLink: 'https://linktoimage.com', published: true }, ... ] }
// - POST /users/courses/:courseId
//   Description: Purchases a course. courseId in the URL path should be replaced with the ID of the course to be purchased.
//   Input: Headers: { 'username': 'username', 'password': 'password' }
//   Output: { message: 'Course purchased successfully' }
// - GET /users/purchasedCourses
//   Description: Lists all the courses purchased by the user.
//   Input: Headers: { 'username': 'username', 'password': 'password' }
//   Output: { purchasedCourses: [ { id: 1, title: 'course title', description: 'course description', price: 100, imageLink: 'https://linktoimage.com', published: true }, ... ] }

const { Router } = require("express");
const router = Router();
const userMiddleware = require("../middleware/user");
const { User, Admin, Course } = require("../db/index.js");
const jwt = require("jsonwebtoken");
const { Secret_key } = require("../config.js");
const { userAdminSchema, courseSchema } = require("../db/zodSchema.js");

const bcrypt = require("bcrypt");

// User Routes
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
    const user = await User.findOne({
      username: username,
    });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log(isPasswordValid);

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
  // Implement user signup logic
  const { username, password } = req.body;
  const result = userAdminSchema.safeParse(req.body);
  if (!result.success) {
    return res
      .status(400)
      .json({ message: "Invalid input", errors: result.error.errors });
  }
  try {
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const newUser = await User.create({ username, password: hashedPassword });
    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error creating user" });
  }
});

router.get("/courses", userMiddleware, async (req, res) => {
  // Implement listing all courses logic

  try {
    const courses = await Course.find();
    res.status(200).json({ courses });
  } catch (error) {
    res.status(500).json({ message: "Error fetching courses" });
  }
});

router.post("/courses/:courseId", userMiddleware, async (req, res) => {
  // Implement course purchase logic
  const courseId = req.params.courseId;
  const username = req.user.username;
  try {
    // const course = await Course.findById(courseId);
    // if (!course) {
    //   return res.status(404).json({ message: "Course not found" });
    // }
    // console.log(course);

    // const user = await User.findOne({ username });
    // if (!user) {
    //   return res.status(404).json({ message: "User not found" });
    // }
    // console.log(user);

    // user.purchasedCourses.push(courseId);
    await User.updateOne(
      {
        username: username,
      },
      {
        $push: {
          purchasedCourses: courseId,
        },
      }
    );

    res.status(200).json({ message: "Course purchased successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error purchasing course" });
  }
});

router.get("/purchasedCourses", userMiddleware, async (req, res) => {
  const username = req.user.username; // From decoded JWT
  try {
    const user = await User.findOne({
      username: username,
    });

    const purchasedCourses = user.purchasedCourses;
    res.json({ purchasedCourses });
  } catch (error) {
    res.status(500).json({ message: "Error fetching purchased courses" });
  }
});

module.exports = router;
