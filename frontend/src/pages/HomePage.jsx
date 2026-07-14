import React, { useCallback, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import {
  FaWallet,
  FaExchangeAlt,
  FaChartLine,
  FaEye,
  FaEyeSlash,
  FaSpinner,
} from "react-icons/fa";
import axios from "axios";
import { toast } from "react-hot-toast";

const HomePage = () => {
  const navigate = useNavigate();

  const [wallet, setWallet] = useState({
    balance: 0,
    lastTransaction: null,
  });

  const [showBalance, setShowBalance] = useState(true);
  const [loading, setLoading] = useState(false);

  // ✅ FIXED FETCH FUNCTION
  const fetchBalance = useCallback(async () => {
    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        toast.error("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      setLoading(true);

      const res = await axios.get("http://localhost:5000/api/balance", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 10000,
      });

      setWallet({
        balance: res.data?.balance || 0,
        lastTransaction: res.data?.lastTransaction || null,
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to fetch wallet data."
      );

      if (error.response?.status === 401) {
        localStorage.removeItem("accessToken");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // ✅ AUTO LOAD + REFRESH
  useEffect(() => {
    fetchBalance();

    const interval = setInterval(fetchBalance, 30000);

    return () => clearInterval(interval);
  }, [fetchBalance]);

  return (
    <div className="bg-[#0b1120] min-h-screen text-white">
      <Navbar />

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-50">
          <FaSpinner className="animate-spin text-5xl text-emerald-400 mb-4" />
          <p className="text-white/60 text-sm">Syncing wallet...</p>
        </div>
      )}

      <div className="p-6 max-w-4xl mx-auto">
        <p className="text-white/50 text-sm mb-4">Welcome back 👋</p>

        {/* Wallet Card */}
        <div className="bg-gradient-to-br from-emerald-500/80 to-emerald-700/70 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl">
          <p className="text-sm text-white/70">Total Balance</p>

          <div className="flex items-center justify-between mt-3">
            <h1 className="text-3xl font-bold">
              {showBalance
                ? `₦${Number(wallet.balance).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`
                : "••••••"}
            </h1>

            <button
              onClick={() => setShowBalance(!showBalance)}
              className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition"
            >
              {showBalance ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          {/* Actions */}
          <div className="flex justify-between mt-6">
            <button
              onClick={() => navigate("/withdraw")}
              className="bg-white text-emerald-600 px-6 py-2 rounded-full font-semibold"
            >
              Withdraw
            </button>

            <button
              onClick={() => navigate("/transfer")}
              className="border border-white/40 px-6 py-2 rounded-full hover:bg-white/10 transition"
            >
              Transfer
            </button>
          </div>
        </div>

        {/* Last Transaction */}
        {wallet.lastTransaction?.type && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 mt-8">
            <h3 className="text-white/70 font-semibold mb-4">
              Last Transaction
            </h3>

            <div className="space-y-2 text-sm">
              <p>
                <span className="text-white/50">Type:</span>{" "}
                {wallet.lastTransaction.type}
              </p>

              <p>
                <span className="text-white/50">Amount:</span> ₦
                {wallet.lastTransaction.amount?.toLocaleString()}
              </p>

              <p>
                <span className="text-white/50">Reference:</span>{" "}
                {wallet.lastTransaction.reference}
              </p>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-5 mt-10">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col items-center hover:bg-emerald-500/10 transition cursor-pointer">
            <FaWallet className="text-2xl mb-3 text-emerald-400" />
            <span className="text-sm">Deposit</span>
          </div>

          <div
            onClick={() => navigate("/transfer")}
            className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col items-center hover:bg-yellow-500/10 transition cursor-pointer"
          >
            <FaExchangeAlt className="text-2xl mb-3 text-yellow-400" />
            <span className="text-sm">Transfer</span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col items-center hover:bg-blue-500/10 transition cursor-pointer">
            <FaChartLine className="text-2xl mb-3 text-blue-400" />
            <span className="text-sm">Invest</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;