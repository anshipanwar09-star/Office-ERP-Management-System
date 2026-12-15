const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    roles: {
      type: [String],
      enum: ["hr", "employee", "admin"],
      default: ["employee"],
    },
    position: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    staffId: {
      type: String,
      unique: true,
      sparse: true,
    },
    department: {
      type: String,
      default: "",
    },
    departmentCode: {
      type: String,
      default: "",
    },
    profileImage: {
      type: String,
      default: "",
    },
    // Address
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      postal_code: String,
    },

    // Emergency Contact
    emergency_contact: {
      name: String,
      relation: String,
      contact_number: String,
    },

    date_of_birth: { type: Date },
    gender: { type: String, enum: ["Male", "Female", "Other"] },
    profile_image: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
