import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import SoftBackdrop from "../components/SoftBackdrop";

const SignUp = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validatePassword = (password) => {
    return /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, email, phone, password, confirmPassword } = formData;

    if (!name || !email || !phone || !password || !confirmPassword) {
      return toast.error("All fields are required");
    }

    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    if (!validatePassword(password)) {
      return toast.error(
        "Password must be 8+ chars, include uppercase, number & special character"
      );
    }

    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/signup",
        {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          phone: phone.trim(),
          password,
          confirmPassword,
        },
        {
          withCredentials: true,
        }
      );

      toast.success(res.data.message || "Account created 🎉");

// store userId for OTP verification
localStorage.setItem("userId", res.data.userId);

setTimeout(() => {
  navigate("/verify-otp");
}, 700);

    } catch (err) {
      console.error("SIGNUP ERROR:", err.response?.data);

      toast.error(
        err.response?.data?.message || "Signup failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const isFormValid =
    formData.name &&
    formData.email &&
    formData.phone &&
    formData.password &&
    formData.confirmPassword;

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#1E1B4B] overflow-hidden">

      {/* Glow */}
      <div className="absolute w-72 h-72 bg-purple-600/30 rounded-full blur-3xl top-10 left-10 animate-pulse"></div>
      <div className="absolute w-72 h-72 bg-indigo-600/30 rounded-full blur-3xl bottom-10 right-10 animate-pulse"></div>

      <SoftBackdrop />
      <Toaster position="top-right" />

      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl"
      >
        <h1 className="text-3xl font-semibold text-white text-center">
          Create Account
        </h1>

        <p className="text-gray-400 text-sm text-center mt-2">
          Join your fintech wallet
        </p>

        {/* Inputs */}
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          className="w-full mt-8 h-12 rounded-xl px-4 bg-white/5 border border-white/10 text-white outline-none focus:border-purple-500"
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          className="w-full mt-4 h-12 rounded-xl px-4 bg-white/5 border border-white/10 text-white outline-none focus:border-purple-500"
          required
        />

        <input
          type="tel"
          name="phone"
          placeholder="Phone"
          value={formData.phone}
          onChange={handleChange}
          className="w-full mt-4 h-12 rounded-xl px-4 bg-white/5 border border-white/10 text-white outline-none focus:border-purple-500"
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full mt-4 h-12 rounded-xl px-4 bg-white/5 border border-white/10 text-white outline-none focus:border-purple-500"
          required
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          className="w-full mt-4 h-12 rounded-xl px-4 bg-white/5 border border-white/10 text-white outline-none focus:border-purple-500"
          required
        />

        {/* Button */}
        <button
          type="submit"
          disabled={loading || !isFormValid}
          className="mt-6 w-full h-12 rounded-xl text-white font-medium 
          bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] 
          hover:scale-[1.02] transition-all duration-300 
          shadow-[0_0_25px_rgba(124,58,237,0.4)] 
          disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        <p className="text-gray-400 text-sm text-center mt-6">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-purple-400 hover:underline cursor-pointer"
          >
            Login
          </span>
        </p>
      </form>
    </div>
  );
};

export default SignUp;