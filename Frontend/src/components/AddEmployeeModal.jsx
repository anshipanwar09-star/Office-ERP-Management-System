import React, { useState } from "react";
import config from "../config";
import Loader from "../components/Loader";
import Alert from "../components/Alert";
import { FaEye, FaEyeSlash } from "react-icons/fa";

function AddEmployeeModal({ onClose, onSuccess, departments }) {
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    position: "",
    date_of_birth: "",
    gender: "",
    address: {
      street: "",
      city: "",
      state: "",
      country: "",
      postal_code: "",
    },
    emergency_contact: {
      name: "",
      relation: "",
      contact_number: "",
    },
    department: "na",
    date_of_joining: "",
    experience: 0,
    skills: "",
    domain: "",
    shift: "General",
    work_location: "",
    status: "Active",
  });

  const shifts = ["Morning", "Evening", "Night", "General"];
  const statusOptions = ["Active", "On Leave", "Resigned", "Terminated"];
  const genderOptions = ["Male", "Female", "Other"];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes("address.") || name.includes("emergency_contact.")) {
      const [section, key] = name.split(".");
      setForm((prev) => ({
        ...prev,
        [section]: { ...prev[section], [key]: value },
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/employees/add`, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
  ...form,
  skills: form.skills
    .split(",")
    .map((skill) => skill.trim())
    .filter((skill) => skill !== ""),
}),
      });
      const data = await res.json();

      if (res.ok) {
        setAlert({ type: "success", message: data.message });

        onSuccess?.();
        onClose();
      } else {
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: data.message });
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
      {/* Backdrop */}
      <div 
        className="fixed inset-0 backdrop-blur-sm bg-white/10"
        onClick={onClose}
      />
      {loader && <Loader />}
      <form
        onSubmit={handleSubmit}
        className="relative z-10 bg-white p-6 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl"
      >
        <Alert alert={alert} setAlert={setAlert} />
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer absolute top-3 right-3 text-gray-500 hover:text-red-500 text-xl"
        >
          &times;
        </button>

        <div className="border-b border-gray-200 pb-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Employee Registration
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Fill in the employee details to create a new account.
          </p>
        </div>
        <div className="sm:col-span-2 mt-4">
          <h3 className="col-span-2 text-lg font-semibold text-gray-800 border-b pb-2 mb-2">
            👤 Personal Information
          </h3>
        </div>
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
              placeholder="Enter email address"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
            />
          </div>
          <div>
            <Label required>Phone</Label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="employee-form"
              required
            />
          </div>
          <div>
            <Label required>Password</Label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                className="employee-form pr-10"
                placeholder="Enter password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          <div>
            <Label required>Position</Label>
            <input
              type="text"
              name="position"
              value={form.position}
              onChange={handleChange}
              className="employee-form"
              required
            />
          </div>
          <div>
            <Label required>Date of Birth</Label>
            <input
              required
              type="date"
              name="date_of_birth"
              value={form.date_of_birth}
              onChange={handleChange}
              className="employee-form"
            />
          </div>
          <div>
            <Label required>Gender</Label>
            <select
              name="gender"
              value={form.gender}
              onChange={handleChange}
              required
              className="employee-form"
            >
              <option value="">Select Gender</option>
              {genderOptions.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          {/* Address */}
          <div className="sm:col-span-2 mt-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
              📍 Address
            </h3>
          </div>
          <div>
            <Label>Street</Label>
            <input
              type="text"
              name="address.street"
              value={form.address.street}
              onChange={handleChange}
              className="employee-form"
            />
          </div>
          <div>
            <Label>City</Label>
            <input
              type="text"
              name="address.city"
              value={form.address.city}
              onChange={handleChange}
              className="employee-form"
            />
          </div>
          <div>
            <Label>State</Label>
            <input
              type="text"
              name="address.state"
              value={form.address.state}
              onChange={handleChange}
              className="employee-form"
            />
          </div>
          <div>
            <Label>Country</Label>
            <input
              type="text"
              name="address.country"
              value={form.address.country}
              onChange={handleChange}
              className="employee-form"
            />
          </div>
          <div>
            <Label>Postal Code</Label>
            <input
              type="text"
              name="address.postal_code"
              value={form.address.postal_code}
              onChange={handleChange}
              className="employee-form"
            />
          </div>

          <div className="sm:col-span-2 mt-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
              🚨 Emergency Contact
            </h3>
          </div>
          {/* Emergency Contact */}
          <div>
            <Label>Emergency Contact Name</Label>
            <input
              type="text"
              name="emergency_contact.name"
              value={form.emergency_contact.name}
              onChange={handleChange}
              className="employee-form"
            />
          </div>

          <div>
  <Label>Relationship</Label>
  <select
    name="emergency_contact.relation"
    value={form.emergency_contact.relation}
    onChange={handleChange}
    className="employee-form"
  >
    <option value="">Select Relationship</option>
    <option value="Father">Father</option>
    <option value="Mother">Mother</option>
    <option value="Brother">Brother</option>
    <option value="Sister">Sister</option>
    <option value="Spouse">Spouse</option>
    <option value="Guardian">Guardian</option>
    <option value="Friend">Friend</option>
    <option value="Other">Other</option>
  </select>
</div>

          <div>
            <Label>Contact Number</Label>
            <input
              type="text"
              name="emergency_contact.contact_number"
              value={form.emergency_contact.contact_number}
              onChange={handleChange}
              className="employee-form"
            />
          </div>

          <div className="sm:col-span-2 mt-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
              💼 Employment Details
            </h3>
          </div>
          <div>
            <Label required>Department</Label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              required
              className="employee-form"
            >
              <option value="" disabled>
                Select Department
              </option>
              {departments.map((dept, idx) => (
                <option key={dept._id + idx} value={dept.name}>
                  {dept.name}
                </option>
              ))}
              <option value="na">N/A For Now</option>
            </select>
          </div>

          <div>
            <Label required>Date of Joining</Label>
            <input
              type="date"
              name="date_of_joining"
              value={form.date_of_joining}
              onChange={handleChange}
              required
              className="employee-form"
            />
          </div>
          <div>
            <Label>Experience (Years)</Label>
            <input
              type="number"
              name="experience"
              value={form.experience}
              onChange={handleChange}
              className="employee-form"
            />
          </div>
          <div>
            <Label>Skills (comma separated)</Label>
            <input
              type="text"
              name="skills"
              value={form.skills}
              onChange={handleChange}
              className="employee-form"
            />
          </div>
          <div>
            <Label>Domain</Label>
            <input
              type="text"
              name="domain"
              value={form.domain}
              onChange={handleChange}
              className="employee-form"
            />
          </div>

          <div>
            <Label>Shift</Label>
            <select
              name="shift"
              value={form.shift}
              onChange={handleChange}
              className="employee-form"
            >
              {shifts.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Work Location</Label>
            <input
              type="text"
              name="work_location"
              value={form.work_location}
              onChange={handleChange}
              className="employee-form"
            />
          </div>

          <div>
            <Label>Status</Label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="employee-form"
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer bg-gray-500 text-white px-4 py-2 rounded"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded"
          >
            Add Employee
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddEmployeeModal;
