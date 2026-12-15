const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "clashingfire716@gmail.com", // your Gmail
    pass: "msan mnit vrka jqbu", // app password
  },
});

async function sendTaskAssignedEmail(user, task, team) {
  const mailOptions = {
    from: `"Task Manager" <${process.env.GMAIL_USER}>`,
    to: user.email,
    subject: `New Task Assigned: ${task.title}`,
    text: `
Hi ${user.name},
 
You have been assigned a new task as part of your team: ${task?.team?.name}.

Task Details:
- Title: ${task.title}
- Description: ${task.description || "No description provided"}
- Status: ${task.status}
- Priority: ${task.priority}
- Progress: ${task.progress}%
- Deadline: ${
      task.deadline ? new Date(task.deadline).toDateString() : "Not set"
    }

Team Info:
- Team Name: ${task.team?.name}
- Team Members: ${task.team?.members?.length}
- Team Leader: ${task.team?.leader === user._id.toString() ? "You" : "Another Member"}

Please log in to the portal to view more details and begin working on the task.

Best regards,  
Task Management System
    `.trim(),
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(` Email sent to ${user.email}`);
  } catch (err) {
    console.error(` Failed to send email to ${user.email}:`, err);
  }
}

/**
 * Send email for task status updates
 */
async function sendTaskStatusUpdateEmail(user, task, previousStatus, newStatus) {
  const mailOptions = {
    from: `"Task Manager" <${process.env.GMAIL_USER}>`,
    to: user.email,
    subject: `Task Status Updated: ${task.taskId || task.title}`,
    text: `
Hi ${user.name},

The status of your task has been updated.

Task Details:
|- Task ID: ${task.taskId || "N/A"}
|- Title: ${task.title}
|- Previous Status: ${previousStatus}
|- New Status: ${newStatus}
|- Progress: ${task.progress}%

Please log in to the portal to view more details.

Best regards,
Task Management System
    `.trim(),
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Status update email sent to ${user.email}`);
  } catch (err) {
    console.error(`Failed to send status update email to ${user.email}:`, err);
  }
}

/**
 * Send email for task approval
 */
async function sendTaskApprovalEmail(user, task) {
  const mailOptions = {
    from: `"Task Manager" <${process.env.GMAIL_USER}>`,
    to: user.email,
    subject: `Task Approved: ${task.taskId || task.title}`,
    text: `
Hi ${user.name},

Great news! Your task has been approved.

Task Details:
|- Task ID: ${task.taskId || "N/A"}
|- Title: ${task.title}
|- Completion Date: ${task.completionDate ? new Date(task.completionDate).toDateString() : "N/A"}

Congratulations on completing this task!

Best regards,
Task Management System
    `.trim(),
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Approval email sent to ${user.email}`);
  } catch (err) {
    console.error(`Failed to send approval email to ${user.email}:`, err);
  }
}

/**
 * Send email for task rejection
 */
async function sendTaskRejectionEmail(user, task, comments) {
  const mailOptions = {
    from: `"Task Manager" <${process.env.GMAIL_USER}>`,
    to: user.email,
    subject: `Task Revision Required: ${task.taskId || task.title}`,
    text: `
Hi ${user.name},

Your task submission requires revision.

Task Details:
|- Task ID: ${task.taskId || "N/A"}
|- Title: ${task.title}

Reviewer Comments:
${comments}

Please log in to the portal to review the comments and make the necessary revisions.

Best regards,
Task Management System
    `.trim(),
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Rejection email sent to ${user.email}`);
  } catch (err) {
    console.error(`Failed to send rejection email to ${user.email}:`, err);
  }
}

/**
 * Send email for task comment
 */
async function sendTaskCommentEmail(user, task, commenterName, comment) {
  const mailOptions = {
    from: `"Task Manager" <${process.env.GMAIL_USER}>`,
    to: user.email,
    subject: `New Comment on Task: ${task.taskId || task.title}`,
    text: `
Hi ${user.name},

${commenterName} has added a new comment to your task.

Task Details:
|- Task ID: ${task.taskId || "N/A"}
|- Title: ${task.title}

Comment:
${comment}

Please log in to the portal to view and respond.

Best regards,
Task Management System
    `.trim(),
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Comment email sent to ${user.email}`);
  } catch (err) {
    console.error(`Failed to send comment email to ${user.email}:`, err);
  }
}

module.exports = {
  sendTaskAssignedEmail,
  sendTaskStatusUpdateEmail,
  sendTaskApprovalEmail,
  sendTaskRejectionEmail,
  sendTaskCommentEmail,
};
