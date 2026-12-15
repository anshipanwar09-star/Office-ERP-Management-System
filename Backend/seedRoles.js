const mongoose = require("mongoose");
const Role = require("./models/role.model");

require("dotenv").config();

const defaultRoles = [
  {
    name: "Admin",
    description: "Full system access with all permissions",
    status: "Active",
    permissions: {
      employees: { view: true, create: true, edit: true, delete: true },
      trainees: { view: true, create: true, edit: true, delete: true },
      departments: { view: true, create: true, edit: true, delete: true },
      teams: { view: true, create: true, edit: true, delete: true },
      clients: { view: true, create: true, edit: true, delete: true },
      projects: { view: true, create: true, edit: true, delete: true },
      tasks: { view: true, create: true, edit: true, delete: true },
      leaves: { view: true, create: true, edit: true, delete: true },
      recruitment: { view: true, create: true, edit: true, delete: true },
      applicants: { view: true, create: true, edit: true, delete: true },
      reports: { view: true, create: true, edit: true, delete: true },
      notifications: { view: true, create: true, edit: true, delete: true },
      users: { view: true, create: true, edit: true, delete: true },
      roles: { view: true, create: true, edit: true, delete: true },
      activityLogs: { view: true, create: true, edit: true, delete: true },
    },
  },
  {
    name: "HR",
    description: "Human Resources with employee and recruitment management",
    status: "Active",
    permissions: {
      employees: { view: true, create: true, edit: true, delete: false },
      trainees: { view: true, create: true, edit: true, delete: false },
      departments: { view: true, create: false, edit: true, delete: false },
      teams: { view: true, create: true, edit: true, delete: false },
      clients: { view: true, create: false, edit: false, delete: false },
      projects: { view: true, create: false, edit: false, delete: false },
      tasks: { view: true, create: true, edit: true, delete: false },
      leaves: { view: true, create: true, edit: true, delete: true },
      recruitment: { view: true, create: true, edit: true, delete: true },
      applicants: { view: true, create: true, edit: true, delete: true },
      reports: { view: true, create: true, edit: false, delete: false },
      notifications: { view: true, create: true, edit: true, delete: true },
      users: { view: true, create: false, edit: false, delete: false },
      roles: { view: false, create: false, edit: false, delete: false },
      activityLogs: { view: false, create: false, edit: false, delete: false },
    },
  },
  {
    name: "Manager",
    description: "Team manager with task and project oversight",
    status: "Active",
    permissions: {
      employees: { view: true, create: false, edit: true, delete: false },
      trainees: { view: true, create: false, edit: true, delete: false },
      departments: { view: true, create: false, edit: false, delete: false },
      teams: { view: true, create: true, edit: true, delete: false },
      clients: { view: true, create: false, edit: false, delete: false },
      projects: { view: true, create: true, edit: true, delete: false },
      tasks: { view: true, create: true, edit: true, delete: true },
      leaves: { view: true, create: false, edit: true, delete: false },
      recruitment: { view: true, create: false, edit: false, delete: false },
      applicants: { view: true, create: false, edit: false, delete: false },
      reports: { view: true, create: true, edit: false, delete: false },
      notifications: { view: true, create: true, edit: true, delete: true },
      users: { view: false, create: false, edit: false, delete: false },
      roles: { view: false, create: false, edit: false, delete: false },
      activityLogs: { view: false, create: false, edit: false, delete: false },
    },
  },
  {
    name: "Employee",
    description: "Standard employee with basic access",
    status: "Active",
    permissions: {
      employees: { view: true, create: false, edit: false, delete: false },
      trainees: { view: false, create: false, edit: false, delete: false },
      departments: { view: true, create: false, edit: false, delete: false },
      teams: { view: true, create: false, edit: false, delete: false },
      clients: { view: false, create: false, edit: false, delete: false },
      projects: { view: true, create: false, edit: false, delete: false },
      tasks: { view: true, create: false, edit: true, delete: false },
      leaves: { view: true, create: true, edit: true, delete: true },
      recruitment: { view: false, create: false, edit: false, delete: false },
      applicants: { view: false, create: false, edit: false, delete: false },
      reports: { view: false, create: false, edit: false, delete: false },
      notifications: { view: true, create: false, edit: false, delete: false },
      users: { view: false, create: false, edit: false, delete: false },
      roles: { view: false, create: false, edit: false, delete: false },
      activityLogs: { view: false, create: false, edit: false, delete: false },
    },
  },
  {
    name: "CEO",
    description: "Chief Executive Officer with strategic oversight",
    status: "Active",
    permissions: {
      employees: { view: true, create: true, edit: true, delete: true },
      trainees: { view: true, create: true, edit: true, delete: true },
      departments: { view: true, create: true, edit: true, delete: true },
      teams: { view: true, create: true, edit: true, delete: true },
      clients: { view: true, create: true, edit: true, delete: true },
      projects: { view: true, create: true, edit: true, delete: true },
      tasks: { view: true, create: true, edit: true, delete: true },
      leaves: { view: true, create: true, edit: true, delete: true },
      recruitment: { view: true, create: true, edit: true, delete: true },
      applicants: { view: true, create: true, edit: true, delete: true },
      reports: { view: true, create: true, edit: true, delete: true },
      notifications: { view: true, create: true, edit: true, delete: true },
      users: { view: true, create: true, edit: true, delete: true },
      roles: { view: true, create: true, edit: true, delete: true },
      activityLogs: { view: true, create: true, edit: true, delete: true },
    },
  },
];

async function seedRoles() {
  try {
    await mongoose.connect("mongodb://localhost:27017/erpdb");
    console.log("Connected to MongoDB");

    // Clear existing roles
    await Role.deleteMany({});
    console.log("Cleared existing roles");

    // Insert default roles
    const insertedRoles = await Role.insertMany(defaultRoles);
    console.log(`Inserted ${insertedRoles.length} default roles:`);
    insertedRoles.forEach((role) => {
      console.log(`- ${role.name}: ${role.description}`);
    });

    console.log("Role seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding roles:", error);
  } finally {
    await mongoose.disconnect();
  }
}

// Keep this script safe to import from the API. Running it directly remains an
// explicit destructive reset for local development; the API uses the
// idempotent missing-only initializer in the role controller instead.
if (require.main === module) {
  seedRoles();
}

module.exports = defaultRoles;
