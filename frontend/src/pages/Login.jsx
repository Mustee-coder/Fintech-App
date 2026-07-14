import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { Eye, EyeOff, Loader2 } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/login",
        formData,
        {
          withCredentials: true,
        }
      );

      // ✅ Save token + user
      localStorage.setItem("accessToken", res.data.accessToken);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      toast.success(res.data.message || "Login successful 🎉");

      navigate("/");
    } catch (err) {
      console.log("LOGIN ERROR:", err.response?.data);

      // ❗ OTP REQUIRED FLOW
      if (err.response?.data?.requiresOtp) {
        localStorage.setItem("userId", err.response.data.userId);

        toast.error("Please verify your account");

        navigate(`/verify-otp/${err.response.data.userId}`);
        return;
      }

      // ❗ NORMAL ERROR
      toast.error(
        err.response?.data?.message || "Login failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#1E1B4B] relative overflow-hidden">

      {/* Glow */}
      <div className="absolute w-72 h-72 bg-purple-600/30 rounded-full blur-3xl top-10 left-10 animate-pulse"></div>
      <div className="absolute w-72 h-72 bg-indigo-600/30 rounded-full blur-3xl bottom-10 right-10 animate-pulse"></div>

      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl"
      >
        <h1 className="text-3xl font-semibold text-white text-center">
          Welcome Back
        </h1>

        <p className="text-gray-400 text-sm text-center mt-2">
          Login to continue
        </p>

        {/* Email */}
        <div className="mt-8">
          <label className="text-sm text-gray-400">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
            className="w-full mt-2 h-12 px-4 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-purple-500"
          />
        </div>

        {/* Password */}
        <div className="mt-5">
          <label className="text-sm text-gray-400">Password</label>

          <div className="relative mt-2">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              className="w-full h-12 px-4 pr-10 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-purple-500"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-gray-400 hover:text-purple-400"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Button */}
        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full h-12 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] text-white font-medium flex items-center justify-center disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            "Login"
          )}
        </button>

        {/* Signup */}
        <p className="text-gray-400 text-sm text-center mt-6">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/signup")}
            className="text-purple-400 cursor-pointer hover:underline"
          >
            Sign Up
          </span>
        </p>
      </form>
    </div>
  );
};

export default Login;