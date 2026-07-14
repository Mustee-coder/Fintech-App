import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaCopy,
  FaSpinner,
} from "react-icons/fa";
import { toast } from "react-hot-toast";

const Profile = () => {
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("accessToken");

        if (!token) {
          setError("No token found, please login first");
          setLoading(false);
          return;
        }

        const res = await axios.get(
          "http://localhost:5000/api/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUser(res.data);
      } catch (err) {
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const copyAccountNumber = () => {
    navigator.clipboard.writeText(user?.accountNumber || "");
    toast.success("Account number copied!");
  };

  if (error) {
    return (
      <div className="text-center text-red-500 mt-20 font-semibold">
        {error}
      </div>
    );
  }

  return (
    <>
      {loading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <FaSpinner className="animate-spin text-5xl text-emerald-400" />
        </div>
      )}

      <div className="min-h-screen bg-gradient-to-b from-black via-zinc-900 to-black text-white p-6">
        <div className="max-w-md mx-auto space-y-6">

          {/* Profile Card */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col items-center">
            <img
              src={user?.avatar || "https://i.pravatar.cc/150?img=12"}
              alt="Avatar"
              className="w-24 h-24 rounded-full ring-4 ring-emerald-500/40 object-cover"
            />

            <h2 className="text-xl font-semibold mt-4">
              {user?.fullName || "Your Name"}
            </h2>

            <span className="mt-2 px-3 py-1 text-xs rounded-full bg-emerald-500/20 text-emerald-400">
              {user?.accountTier || "Basic"} Account
            </span>
          </div>

          {/* Details */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">

            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <span className="text-gray-400">Account Number</span>

              <div className="flex items-center gap-2">
                <span>{user?.accountNumber || "N/A"}</span>
                <FaCopy
                  className="cursor-pointer text-gray-400 hover:text-emerald-500"
                  onClick={copyAccountNumber}
                />
              </div>
            </div>

            <div className="flex justify-between border-b border-white/5 pb-3">
              <span className="text-gray-400">Phone</span>
              <span>{user?.phone || "N/A"}</span>
            </div>

            <div className="flex justify-between border-b border-white/5 pb-3">
              <span className="text-gray-400">Email</span>
              <span className="text-xs">{user?.email || "N/A"}</span>
            </div>

            <div className="flex justify-between border-b border-white/5 pb-3">
              <span className="text-gray-400">Verified</span>
              <span>{user?.isVerified ? "Yes" : "No"}</span>
            </div>

            <div className="flex justify-between border-b border-white/5 pb-3">
              <span className="text-gray-400">KYC Level</span>
              <span>{user?.kycLevel || "Basic"}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Joined</span>
              <span>
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString()
                  : "N/A"}
              </span>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Profile;