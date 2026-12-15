const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/user.model");

mongoose
  .connect("mongodb://localhost:27017/erpdb")
  .then(async () => {
    console.log("MongoDB Connected");

    const users = [
      {
        name: "Admin User",
        email: "admin@gmail.com",
        password: "admin",
        roles: ["admin"],
        position: "ADMIN",
        phone: "1234567891",
      },
      {
        name: "HR User",
        email: "hr@gmail.com",
        password: "hr123",
        roles: ["hr"],
        position: "HR MANAGER",
        phone: "9876543210",
      },
      {
        name: "Employee User",
        email: "employee@gmail.com",
        password: "emp123",
        roles: ["employee"],
        position: "Software Engineer",
        phone: "9876543211",
      },
    ];

    for (const user of users) {
      const exists = await User.findOne({ email: user.email });

      if (!exists) {
        const hashedPassword = await bcrypt.hash(user.password, 10);

        await User.create({
          ...user,
          password: hashedPassword,
        });

        console.log(`${user.roles[0]} created`);
      } else {
        console.log(`${user.email} already exists`);
      }
    }

    mongoose.disconnect();
  })
  .catch((err) => console.log(err));