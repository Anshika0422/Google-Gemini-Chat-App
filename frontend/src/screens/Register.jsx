import React, { useState, useContext } from "react";
import { Toaster, toast } from "sonner";
import { HiOutlineMail, HiOutlineLockClosed } from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";
import axios from "../config/axios";
import AuthLayout from "../layouts/AuthLayout.jsx";

const Register = () => {
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("/users/register", {
        email: form.email,
        password: form.password,
      });

      toast.success("Account created! Redirecting to login...");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Registration failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Toaster position="top-center" richColors />
      <div className="w-full max-w-md bg-white/5 border border-white/10 shadow-xl backdrop-blur-md rounded-2xl px-8 py-10 text-white">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-2">
            <div className="bg-blue-600 text-white p-3 rounded-full">
              <HiOutlineMail size={24} />
            </div>
          </div>
          <h2 className="text-white text-2xl font-semibold">
            Create Your Account
          </h2>
          <p className="text-gray-300 text-sm mt-1">
            Sign up to get started with our platform.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <HiOutlineMail className="absolute left-3 top-3.5 text-gray-400" />
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email"
              required
              className="w-full bg-white/10 text-white pl-10 pr-3 py-2 rounded-md border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="relative">
            <HiOutlineLockClosed className="absolute left-3 top-3.5 text-gray-400" />
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className="w-full bg-white/10 text-white pl-10 pr-3 py-2 rounded-md border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="relative">
            <HiOutlineLockClosed className="absolute left-3 top-3.5 text-gray-400" />
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password"
              required
              className="w-full bg-white/10 text-white pl-10 pr-3 py-2 rounded-md border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-2 rounded-md hover:opacity-90 transition"
          >
            {loading ? "Creating..." : "Register"}
          </button>

          <p className="text-center text-gray-400 text-sm mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-blue-400 hover:underline">
              Login
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
};

export default Register;
