import React, { useState, useContext } from "react";
import { HiOutlineMail, HiOutlineLockClosed } from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";
import { Toaster, toast } from "sonner";
import axios from "../config/axios";
import { UserContext } from "../context/user.context";
import AuthLayout from "../layouts/AuthLayout.jsx";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post("/users/login", {
        email: form.email,
        password: form.password,
      });

      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
      navigate("/");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Toaster position="top-right" richColors closeButton />
      <div
        className="bg-white bg-opacity-10 backdrop-blur-md p-10 rounded-2xl shadow-2xl text-white w-full max-w-lg space-y-6"
        tabIndex={0}
      >
        {/* Branding */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-extrabold text-purple-400">NexusTalk</h1>
          <p className="text-sm text-gray-300 italic">
            Where collaboration meets clarity.
          </p>
          <ul className="text-xs sm:text-sm text-gray-400 space-y-1 pt-1">
            <li>⚡ Real-time chat & collaboration</li>
            <li>🧠 AI-powered responses</li>
            <li>🔐 Secure and seamless</li>
          </ul>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center border-b border-gray-400 py-2 rounded-md px-2 bg-white bg-opacity-5">
            <HiOutlineMail className="mr-2 text-xl" />
            <input
              type="email"
              autoFocus
              placeholder="Enter your email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="bg-transparent w-full focus:outline-none text-white placeholder-gray-400"
              required
            />
          </div>

          <div className="flex items-center border-b border-gray-400 py-2 rounded-md px-2 bg-white bg-opacity-5">
            <HiOutlineLockClosed className="mr-2 text-xl" />
            <input
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="bg-transparent w-full focus:outline-none text-white placeholder-gray-400"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 transition text-white py-2 rounded font-medium"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-sm text-center">
          Don’t have an account?{" "}
          <Link
            to="/register"
            className="text-purple-400 hover:underline transition"
          >
            Register
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default Login;
