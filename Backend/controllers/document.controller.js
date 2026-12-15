const Employee = require("../models/employee.model");

exports.uploadDocument = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { documentType } = req.body;
    const currentUser = req.user;

    // Try to find employee by employeeId first, then by _id
    let employee = await Employee.findOne({ employeeId });
    if (!employee) {
      employee = await Employee.findById(employeeId);
    }

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    // Permission check: HR/Admin can upload for any employee, Employee can only upload for themselves
    const isHrOrAdmin =
      currentUser.roles?.includes("admin") || currentUser.roles?.includes("hr");
    const isOwnDocument =
      employee.user.toString() === currentUser._id.toString();

    if (!isHrOrAdmin && !isOwnDocument) {
      return res.status(403).json({
        message:
          "You do not have permission to upload documents for this employee.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a file.",
      });
    }

    employee.documents.push({
      documentType,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      fileUrl: `/uploads/${req.file.filename}`,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      uploadedAt: new Date(),
    });

    await employee.save();

    res.status(200).json({
      message: "Document uploaded successfully.",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const { employeeId, documentId } = req.params;
    const currentUser = req.user;

    // Try to find employee by employeeId first, then by _id
    let employee = await Employee.findOne({ employeeId });
    if (!employee) {
      employee = await Employee.findById(employeeId);
    }

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    // Permission check: HR/Admin can delete any, Employee can only delete their own
    const isHrOrAdmin =
      currentUser.roles?.includes("admin") || currentUser.roles?.includes("hr");
    const isOwnDocument =
      employee.user.toString() === currentUser._id.toString();

    if (!isHrOrAdmin && !isOwnDocument) {
      return res.status(403).json({
        message: "You do not have permission to delete this document.",
      });
    }

    const document = employee.documents.id(documentId);

    if (!document) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    document.deleteOne();
    await employee.save();

    res.status(200).json({
      message: "Document deleted successfully.",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
