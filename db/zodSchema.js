const zod = require("zod");

const userAdminSchema = zod.object({
  username: zod.email(),
  password: zod.string().min(6).max(100),
});

const courseSchema = zod.object({
  title: zod.string().min(2).max(100),
  description: zod.string().min(10).max(1000),
  price: zod.number().min(0),
  imageLink: zod.string().url(),
});



module.exports = { userAdminSchema, courseSchema };
