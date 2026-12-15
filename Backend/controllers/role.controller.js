const Role = require("../models/role.model");
const ActivityLog = require("../models/activityLog.model");
const defaultRoles = require("../seedRoles");

const ensureDefaultRoles = async () => {
  await Role.bulkWrite(
    defaultRoles.map((role) => ({
      updateOne: {
        filter: { name: role.name },
        update: { $setOnInsert: role },
        upsert: true,
      },
    })),
    { ordered: false }
  );
};

const createRole = async (req, res) => {
  try {
    const { name, description, status, permissions } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Role name is required" });
    }

    const existing = await Role.findOne({ name });
    if (existing) {
      return res.status(409).json({ error: "Role with this name already exists" });
    }

    const newRole = new Role({
      name,
      description: description || "",
      status: status || "Active",
      permissions: permissions || {},
      createdBy: req.user._id,
    });

    await newRole.save();

    // Log activity
    await ActivityLog.create({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Create",
      module: "Roles",
      description: `Created new role: ${name}`,
      metadata: { roleId: newRole._id, roleName: name },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.status(201).json({ message: "Role created successfully", data: newRole });
  } catch (err) {
    console.error("Error in createRole:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const getAllRoles = async (req, res) => {
  try {
    // Initialize only missing built-in roles. Existing role settings are kept.
    await ensureDefaultRoles();
    const { status, search } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const roles = await Role.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ data: roles });
  } catch (err) {
    console.error("Error in getAllRoles:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const getRoleById = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await Role.findById(id);

    if (!role) {
      return res.status(404).json({ error: "Role not found" });
    }

    res.status(200).json({ data: role });
  } catch (err) {
    console.error("Error in getRoleById:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, status, permissions } = req.body;

    const role = await Role.findById(id);
    if (!role) {
      return res.status(404).json({ error: "Role not found" });
    }

    // Check if name is being changed and if it conflicts with existing role
    if (name && name !== role.name) {
      const existing = await Role.findOne({ name });
      if (existing) {
        return res.status(409).json({ error: "Role with this name already exists" });
      }
    }

    const oldName = role.name;

    role.name = name || role.name;
    role.description = description !== undefined ? description : role.description;
    role.status = status || role.status;
    role.permissions = permissions || role.permissions;
    role.updatedBy = req.user._id;

    await role.save();

    // Log activity
    await ActivityLog.create({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Edit",
      module: "Roles",
      description: `Updated role: ${oldName}${name && name !== oldName ? ` to ${name}` : ""}`,
      metadata: { roleId: role._id, oldName, newName: role.name },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.status(200).json({ message: "Role updated successfully", data: role });
  } catch (err) {
    console.error("Error in updateRole:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await Role.findById(id);

    if (!role) {
      return res.status(404).json({ error: "Role not found" });
    }

    const roleName = role.name;
    await Role.findByIdAndDelete(id);

    // Log activity
    await ActivityLog.create({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Delete",
      module: "Roles",
      description: `Deleted role: ${roleName}`,
      metadata: { roleId: id, roleName },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.status(200).json({ message: "Role deleted successfully" });
  } catch (err) {
    console.error("Error in deleteRole:", err);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
};
