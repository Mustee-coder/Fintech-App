import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Loader2 } from "lucide-react";

const OTP_LENGTH = 6;

const VerifyOtp = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [otp, setOtp] = useState(new Array(OTP_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(60);

  const inputsRef = useRef([]);

  // ================= TIMER =================
  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // ================= HANDLE OTP CHANGE =================
  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // auto next input
    if (value && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }

    // auto submit
    const fullOtp = newOtp.join("");
    if (fullOtp.length === OTP_LENGTH) {
      verifyOtp(fullOtp);
    }
  };

  // ================= BACKSPACE =================
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  // ================= VERIFY OTP =================
  const verifyOtp = async (finalOtp) => {
    try {
      setLoading(true);

      const res = await axios.post("http://localhost:5000/api/verify-otp", {
        userId,
        otp: finalOtp,
      });

      toast.success(res.data.message || "Account verified 🎉");

      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  // ================= RESEND OTP =================
  const resendOtp = async () => {
    try {
      setResendLoading(true);

      await axios.post("http://localhost:5000/api/resend-otp", {
        userId,
      });

      toast.success("OTP resent successfully");

      setTimer(60);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#1E1B4B] text-white px-4">
      <Toaster position="top-right" />

      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl text-center">

        <h1 className="text-2xl font-bold">Verify Your Account</h1>
        <p className="text-sm text-gray-400 mt-2">
          Enter the 6-digit code sent to your email
        </p>

        {/* OTP INPUTS */}
        <div className="flex justify-between gap-2 mt-8">
          {otp.map((data, i) => (
            <input
              key={i}
              ref={(el) => (inputsRef.current[i] = el)}
              type="text"
              maxLength={1}
              value={data}
              onChange={(e) => handleChange(e.target.value, i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              className="w-10 h-12 text-center text-xl bg-white/10 border border-white/20 rounded-xl outline-none focus:border-purple-500"
            />
          ))}
        </div>

        {/* VERIFY BUTTON */}
        <button
          onClick={() => verifyOtp(otp.join(""))}
          disabled={loading}
          className="mt-6 w-full h-12 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] flex items-center justify-center"
        >
          {loading ? <Loader2 className="animate-spin" /> : "Verify OTP"}
        </button>

        {/* RESEND */}
        <div className="mt-6 text-sm text-gray-400">
          {timer > 0 ? (
            <p>Resend OTP in {timer}s</p>
          ) : (
            <button
              onClick={resendOtp}
              disabled={resendLoading}
              className="text-purple-400 hover:underline"
            >
              {resendLoading ? "Sending..." : "Resend OTP"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;