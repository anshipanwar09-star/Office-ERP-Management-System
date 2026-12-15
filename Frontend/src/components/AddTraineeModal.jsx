import React, { useState, useEffect } from "react";
import { X, User, Mail, Phone, Calendar, Users, Briefcase, GraduationCap } from "lucide-react";
import config from "../config";
import Loader from "./Loader";
import Alert from "./Alert";

const AddTraineeModal = ({ onClose, onSuccess, employees, departments }) => {
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    position: "",
    department: "",
    startDate: "",
    endDate: "",
    trainingPeriod: "3",
    mentor: "",
    skills: "",
    notes: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/interns/add`, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      if (res.ok) {
        setAlert({ type: "success", message: data.message });
        onSuccess?.();
        setTimeout(() => onClose(), 1500);
      } else {
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to add trainee" });
    } finally {
      setLoader(false);
    }
  };

  const Label = ({ children, required }) => (
    <label className="mb-1 block text-sm font-medium text-gray-700">
      {children} {required && <span className="text-red-500">*</span>}
    </label>
  );

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="fixed inset-0 backdrop-blur-sm bg-white/10" onClick={onClose} />
      {loader && <Loader />}
      
      <div className="relative z-10 bg-white p-6 rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl">
        <Alert alert={alert} setAlert={setAlert} />
        
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Add New Trainee</h2>
            <p className="text-sm text-gray-500 mt-1">Fill in the trainee details to register them.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
              <User size={18} />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label required>Full Name</Label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="employee-form"
                  required
                />
              </div>
              <div>
                <Label required>Email</Label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="employee-form"
                  placeholder="trainee@example.com"
                  required
                />
              </div>
              <div>
                <Label required>Phone</Label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="employee-form"
                  placeholder="+1 234 567 8900"
                />
              </div>
              <div>
                <Label required>Position/Role</Label>
                <input
                  type="text"
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  className="employee-form"
                  placeholder="e.g., Junior Developer"
                  required
                />
              </div>
            </div>
          </div>

          {/* Training Details */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
              <GraduationCap size={18} />
              Training Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label required>Department</Label>
                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  className="employee-form"
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label required>Training Period (Months)</Label>
                <select
                  name="trainingPeriod"
                  value={form.trainingPeriod}
                  onChange={handleChange}
                  className="employee-form"
                  required
                >
                  <option value="1">1 Month</option>
                  <option value="3">3 Months</option>
                  <option value="6">6 Months</option>
                  <option value="12">12 Months</option>
                </select>
              </div>
              <div>
                <Label required>Start Date</Label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className="employee-form"
                  required
                />
              </div>
              <div>
                <Label>End Date</Label>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  className="employee-form"
                />
              </div>
            </div>
          </div>

          {/* Mentor Assignment */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
              <Users size={18} />
              Mentor Assignment
            </h3>
            <div>
              <Label>Assign Mentor</Label>
              <select
                name="mentor"
                value={form.mentor}
                onChange={handleChange}
                className="employee-form"
              >
                <option value="">No Mentor Assigned</option>
                {employees.map((emp) => (
                  <option key={emp._id} value={emp._id}>
                    {emp.user?.name} - {emp.position}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Additional Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
              <Briefcase size={18} />
              Additional Information
            </h3>
            <div className="space-y-4">
              <div>
                <Label>Skills (comma separated)</Label>
                <input
                  type="text"
                  name="skills"
                  value={form.skills}
                  onChange={handleChange}
                  className="employee-form"
                  placeholder="e.g., JavaScript, React, Node.js"
                />
              </div>
              <div>
                <Label>Notes</Label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  className="employee-form"
                  rows="3"
                  placeholder="Any additional notes about the trainee..."
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Add Trainee
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTraineeModal;