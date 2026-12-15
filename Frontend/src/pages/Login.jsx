import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUser,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaUsers,
  FaCalendarCheck,
  FaPaperPlane,
  FaMoneyBillWave,
  FaBriefcase,
  FaTasks,
  FaChartPie,
  FaCog,
} from "react-icons/fa";

import config from "../config";
import Alert from "../components/Alert";
import Loader from "../components/Loader";
import officeLogin from "../assets/officeLogin.png";

const Login = ({ setUser }) => {
  const [loader, setLoader] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [alert, setAlert] = useState({
    type: "",
    message: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const features = [
    { icon: <FaUsers />, label: "Employees" },
    { icon: <FaCalendarCheck />, label: "Attendance" },
    { icon: <FaPaperPlane />, label: "Leave" },
    { icon: <FaMoneyBillWave />, label: "Payroll" },
    { icon: <FaBriefcase />, label: "Projects" },
    { icon: <FaTasks />, label: "Tasks" },
    { icon: <FaChartPie />, label: "Reports" },
    { icon: <FaCog />, label: "Settings" },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      setAlert({
        type: "error",
        message: "Please fill all required fields.",
      });
      return;
    }

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        if (data.user?.roles.includes("admin")) {
          data.user.role = "admin";
        } else {
          data.user.role = data.user.roles[0];
        }
        setUser(data.user || {});
        
        setAlert({
          type: "success",
          message: "Login Successful!",
        });

        navigate("/");
      } else {
        setAlert({
          type: "error",
          message: data.message || "Login Failed.",
        });
      }
    } catch (err) {
      setAlert({
        type: "error",
        message: err.message,
      });
    } finally {
      setLoader(false);
    }

    setFormData({ email: "", password: "" });
  };

  return (
    <div className="min-h-screen flex bg-gray-100">
      {loader && <Loader />}

      {/* LEFT PANEL */}
      <div
        className="hidden lg:flex w-1/2 relative bg-cover bg-center"
        style={{ backgroundImage: `url(${officeLogin})` }}
      >
        <div className="absolute inset-0 bg-blue-950/80"></div>

        <div className="relative z-10 flex flex-col justify-between p-8 text-white w-full">
          <div>
            <h1 className="text-5xl font-bold">
              Office <span className="text-blue-500">ERP</span>
            </h1>

            <h2 className="text-2xl mt-3">Employee Management System</h2>

            <div className="w-20 h-1 bg-blue-500 mt-8 mb-8"></div>

            <p className="text-lg text-gray-200 leading-relaxed">
              A complete solution to manage your employees, attendance, payroll,
              projects and much more — all in one place.
            </p>

            <div className="grid grid-cols-4 gap-6 mt-5">
              {features.map((item, index) => (
                <div
                  key={index}
                  className="bg-white/10 rounded-2xl p-5 text-center backdrop-blur-sm"
                >
                  <div className="text-4xl text-blue-400 flex justify-center mb-2">
                    {item.icon}
                  </div>
                  <p className="text-base">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="text-gray-300">
            © 2029 Office ERP System. All rights reserved.
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex flex-1 justify-center items-center p-8 bg-white lg:bg-transparent">
        <div className="bg-white shadow-2xl rounded-[2rem] w-full max-w-md p-10 border border-gray-100">
          <div className="mb-10">
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
              Welcome Back
            </h1>
            <p className="text-gray-500 mt-3 text-lg font-medium">
              Please enter your details to sign in.
            </p>
          </div>

          <Alert alert={alert} setAlert={setAlert} />

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {/* EMAIL */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">
                Email Address
              </label>
              <div className="group border-2 border-gray-100 rounded-2xl flex items-center px-4 py-3.5 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50 transition-all duration-200 bg-gray-50/50">
                <FaUser className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  className="w-full outline-none bg-transparent ml-3 text-slate-900 placeholder:text-gray-400 font-medium"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-sm font-bold text-slate-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="group border-2 border-gray-100 rounded-2xl flex items-center px-4 py-3.5 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50 transition-all duration-200 bg-gray-50/50">
                <FaLock className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full outline-none bg-transparent ml-3 text-slate-900 placeholder:text-gray-400 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  {showPassword ? (
                    <FaEyeSlash className="text-gray-500" />
                  ) : (
                    <FaEye className="text-gray-500" />
                  )}
                </button>
              </div>
            </div>

            {/* REMEMBER */}
            <div className="flex items-center ml-1">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    className="peer appearance-none w-5 h-5 border-2 border-gray-200 rounded-md checked:bg-blue-600 checked:border-blue-600 transition-all duration-200"
                  />
                  <svg
                    className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none left-[3px]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="4"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">
                  Remember this device
                </span>
              </label>
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              className="w-full bg-slate-900 text-white py-4 rounded-2xl text-lg font-bold hover:bg-slate-800 transition-all duration-200 shadow-xl shadow-slate-200 active:scale-[0.98]"
            >
              Sign In
            </button>

            <div className="flex items-center gap-4 py-2">
              <hr className="flex-1 border-gray-100" />
              <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                OR
              </span>
              <hr className="flex-1 border-gray-100" />
            </div>

            <button
              type="button"
              className="w-full border-2 border-gray-100 rounded-2xl py-3.5 text-slate-700 font-bold hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-3"
            >
              <img
                src="https://www.svgrepo.com/show/355037/google.svg"
                className="w-5 h-5"
                alt="Google"
              />
              Sign in with Google
            </button>

            <p className="text-center text-gray-500 mt-8 text-sm font-medium">
              Don't have an account?{" "}
              <button
                type="button"
                className="text-blue-600 font-bold hover:underline"
              >
                Contact Admin
              </button>
            </p>
            <p className="text-center text-sm text-slate-500">
              Looking for a job?{" "}
              <Link to="/careers" className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
                Browse open positions
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
