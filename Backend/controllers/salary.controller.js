const Salary = require("../models/salary.model");
const Employee = require("../models/employee.model");
const PDFDocument = require("pdfkit");

// Get all salary records for the authenticated employee
const getMySalaries = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Find employee record for the user
    const employee = await Employee.findOne({ user: userId });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee record not found",
      });
    }

    // Get query parameters for filtering
    const { year, month, search } = req.query;
    
    // Build query
    let query = { employee: employee._id };
    
    if (year) {
      query.year = parseInt(year);
    }
    
    if (month) {
      query.month = parseInt(month);
    }
    
    if (search) {
      query.salaryMonth = { $regex: search, $options: "i" };
    }

    // Get salary records sorted by date (newest first)
    const salaries = await Salary.find(query)
      .sort({ year: -1, month: -1 })
      .lean();

    res.status(200).json({
      success: true,
      salaries,
      count: salaries.length,
    });
  } catch (error) {
    console.error("Error fetching salaries:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch salary records",
      error: error.message,
    });
  }
};

// Get a specific salary record by ID
const getSalaryById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    // Find employee record for the user
    const employee = await Employee.findOne({ user: userId });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee record not found",
      });
    }

    // Find salary record and ensure it belongs to the employee
    const salary = await Salary.findOne({
      _id: id,
      employee: employee._id,
    }).lean();

    if (!salary) {
      return res.status(404).json({
        success: false,
        message: "Salary record not found",
      });
    }

    res.status(200).json({
      success: true,
      salary,
    });
  } catch (error) {
    console.error("Error fetching salary:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch salary record",
      error: error.message,
    });
  }
};

// Get salary overview statistics for the authenticated employee
const getSalaryOverview = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Find employee record for the user
    const employee = await Employee.findOne({ user: userId });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee record not found",
      });
    }

    // Get the most recent salary record
    const latestSalary = await Salary.findOne({
      employee: employee._id,
    })
    .sort({ year: -1, month: -1 })
    .lean();

    // Get all salary records for statistics
    const allSalaries = await Salary.find({
      employee: employee._id,
    })
    .sort({ year: -1, month: -1 })
    .lean();

    // Calculate overview data
    let overview = {
      currentMonthSalary: 0,
      netSalary: 0,
      lastSalaryCreditDate: null,
      paymentStatus: "No Salary Records",
      totalSalaryRecords: allSalaries.length,
    };

    if (latestSalary) {
      overview.currentMonthSalary = latestSalary.grossSalary;
      overview.netSalary = latestSalary.netSalary;
      overview.lastSalaryCreditDate = latestSalary.paymentDate;
      overview.paymentStatus = latestSalary.paymentStatus;
    }

    res.status(200).json({
      success: true,
      overview,
    });
  } catch (error) {
    console.error("Error fetching salary overview:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch salary overview",
      error: error.message,
    });
  }
};

// Create a new salary record (Admin/HR only - for testing purposes)
const createSalary = async (req, res) => {
  try {
    const {
      employeeId,
      salaryMonth,
      payPeriod,
      paymentDate,
      earnings,
      deductions,
      paymentStatus,
      paymentMethod,
      transactionReference,
    } = req.body;

    // Find employee
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Parse salary month to get year and month
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    
    let year, month;
    const monthParts = salaryMonth.split(" ");
    if (monthParts.length === 2) {
      month = monthNames.indexOf(monthParts[0]) + 1;
      year = parseInt(monthParts[1]);
    }

    // Create salary record
    const salary = await Salary.create({
      employee: employee._id,
      user: employee.user,
      salaryMonth,
      payPeriod,
      paymentDate: paymentDate ? new Date(paymentDate) : null,
      earnings: earnings || {},
      deductions: deductions || {},
      paymentStatus: paymentStatus || "Pending",
      paymentMethod: paymentMethod || "Bank Transfer",
      transactionReference: transactionReference || "",
      year: year || new Date().getFullYear(),
      month: month || new Date().getMonth() + 1,
    });

    res.status(201).json({
      success: true,
      message: "Salary record created successfully",
      salary,
    });
  } catch (error) {
    console.error("Error creating salary:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create salary record",
      error: error.message,
    });
  }
};

// Generate PDF for salary slip
const generateSalarySlipPDF = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    // Find employee record for the user
    const employee = await Employee.findOne({ user: userId });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee record not found",
      });
    }

    // Find salary record and ensure it belongs to the employee
    const salary = await Salary.findOne({
      _id: id,
      employee: employee._id,
    }).lean();

    if (!salary) {
      return res.status(404).json({
        success: false,
        message: "Salary record not found",
      });
    }

    // Create PDF document
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=SalarySlip-${salary.salaryMonth.replace(' ', '-')}.pdf`);
    
    // Pipe the PDF to the response
    doc.pipe(res);

    // Add company header
    doc.fontSize(20).font('Helvetica-Bold').text('TAC ERP Systems', { align: 'center' });
    doc.fontSize(12).font('Helvetica').text('Salary Slip', { align: 'center' });
    doc.moveDown();

    // Add separator line
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();

    // Employee Information
    doc.fontSize(14).font('Helvetica-Bold').text('Employee Information', { underline: true });
    doc.moveDown();
    doc.fontSize(11).font('Helvetica');
    doc.text(`Name: ${employee.user?.name || 'N/A'}`);
    doc.text(`Employee ID: ${employee.employeeId || 'N/A'}`);
    doc.text(`Department: ${employee.department?.name || 'N/A'}`);
    doc.text(`Position: ${employee.user?.position || 'N/A'}`);
    doc.moveDown();

    // Payment Information
    doc.fontSize(14).font('Helvetica-Bold').text('Payment Information', { underline: true });
    doc.moveDown();
    doc.fontSize(11).font('Helvetica');
    doc.text(`Salary Month: ${salary.salaryMonth}`);
    doc.text(`Pay Period: ${salary.payPeriod}`);
    doc.text(`Payment Date: ${salary.paymentDate ? new Date(salary.paymentDate).toLocaleDateString() : 'Not processed'}`);
    doc.text(`Payment Status: ${salary.paymentStatus}`);
    doc.text(`Payment Method: ${salary.paymentMethod}`);
    doc.text(`Transaction Reference: ${salary.transactionReference || 'N/A'}`);
    doc.moveDown();

    // Earnings
    doc.fontSize(14).font('Helvetica-Bold').text('Earnings', { underline: true });
    doc.moveDown();
    doc.fontSize(11).font('Helvetica');
    doc.text(`Basic Salary: ₹${(salary.earnings?.basicSalary || 0).toLocaleString()}`);
    doc.text(`House Rent Allowance: ₹${(salary.earnings?.houseRentAllowance || 0).toLocaleString()}`);
    doc.text(`Special Allowance: ₹${(salary.earnings?.specialAllowance || 0).toLocaleString()}`);
    doc.text(`Conveyance Allowance: ₹${(salary.earnings?.conveyanceAllowance || 0).toLocaleString()}`);
    doc.text(`Medical Allowance: ₹${(salary.earnings?.medicalAllowance || 0).toLocaleString()}`);
    doc.text(`Performance Bonus: ₹${(salary.earnings?.performanceBonus || 0).toLocaleString()}`);
    doc.text(`Other Allowances: ₹${(salary.earnings?.otherAllowances || 0).toLocaleString()}`);
    doc.moveDown();
    doc.fontSize(12).font('Helvetica-Bold').text(`Gross Salary: ₹${(salary.grossSalary || 0).toLocaleString()}`);
    doc.moveDown();

    // Deductions
    doc.fontSize(14).font('Helvetica-Bold').text('Deductions', { underline: true });
    doc.moveDown();
    doc.fontSize(11).font('Helvetica');
    doc.text(`Provident Fund: -₹${(salary.deductions?.providentFund || 0).toLocaleString()}`);
    doc.text(`Professional Tax: -₹${(salary.deductions?.professionalTax || 0).toLocaleString()}`);
    doc.text(`Income Tax: -₹${(salary.deductions?.incomeTax || 0).toLocaleString()}`);
    doc.text(`Leave Deduction: -₹${(salary.deductions?.leaveDeduction || 0).toLocaleString()}`);
    doc.text(`Late Attendance Deduction: -₹${(salary.deductions?.lateAttendanceDeduction || 0).toLocaleString()}`);
    doc.text(`Other Deductions: -₹${(salary.deductions?.otherDeductions || 0).toLocaleString()}`);
    doc.moveDown();
    doc.fontSize(12).font('Helvetica-Bold').text(`Total Deductions: -₹${(salary.totalDeductions || 0).toLocaleString()}`);
    doc.moveDown();

    // Net Salary
    doc.fontSize(16).font('Helvetica-Bold').fillColor('blue').text(`Net Salary: ₹${(salary.netSalary || 0).toLocaleString()}`, { align: 'center' });
    doc.fillColor('black');
    doc.moveDown();

    // Footer
    doc.fontSize(10).font('Helvetica').text('This is a computer-generated salary slip.', { align: 'center' });
    doc.text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });

    // Finalize PDF
    doc.end();
  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate PDF",
      error: error.message,
    });
  }
};

module.exports = {
  getMySalaries,
  getSalaryById,
  getSalaryOverview,
  createSalary,
  generateSalarySlipPDF,
};