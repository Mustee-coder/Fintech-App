import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { FaWallet, FaExchangeAlt, FaChartLine } from "react-icons/fa";
import axios from "axios";

const Dashboard = () => {
  // --- Auth / user info ---
  const [userToken, setUserToken] = useState(localStorage.getItem("token")); // token from login
  const [userId, setUserId] = useState(localStorage.getItem("userId")); // example
  const [notificationCount, setNotificationCount] = useState(3); // example

  // --- Balance State ---
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userToken) return;

    const fetchBalance = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/balance", {
          headers: { Authorization: `Bearer ${userToken}` },
        });
        setBalance(response.data.balance);
      } catch (error) {
        console.error("Error fetching balance:", error);
        setBalance(0);
      } finally {
        setLoading(false);
      }
    };

    fetchBalance();
  }, [userToken]);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <Navbar userId={userId} notificationCount={notificationCount} />

      <div className="p-6">
        {/* Account Balance */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-gray-500">Account Balance</h2>
          <p className="text-3xl font-bold text-green-500">
            {loading ? "Loading..." : `$${balance?.toLocaleString()}`}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow flex flex-col items-center hover:bg-gray-50 cursor-pointer">
            <FaWallet className="text-2xl mb-2 text-blue-500" />
            <span className="text-blue-500">Deposit</span>
          </div>
          <div className="bg-white p-4 rounded-lg shadow flex flex-col items-center hover:bg-gray-50 cursor-pointer">
            <FaExchangeAlt className="text-2xl mb-2 text-yellow-500" />
            <span className="text-yellow-500">Transfer</span>
          </div>
          <div className="bg-white p-4 rounded-lg shadow flex flex-col items-center hover:bg-gray-50 cursor-pointer">
            <FaChartLine className="text-2xl mb-2 text-green-500" />
            <span className="text-green-500">Invest</span>
          </div>
        </div>

        {/* Transactions */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-gray-700 font-semibold mb-2">Recent Transactions</h2>
          <table className="w-full text-left">
            <thead className="text-gray-500">
              <tr>
                <th className="pb-2">Date</th>
                <th className="pb-2">Description</th>
                <th className="pb-2">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t">
                <td className="py-2 text-red-500">02-Apr-2026</td>
                <td className="py-2 text-red-500">Grocery Shopping</td>
                <td className="py-2 text-red-500">-$120</td>
              </tr>
              <tr className="border-t">
                <td className="py-2 text-green-500">03-Apr-2026</td>
                <td className="py-2 text-green-500">Investment Return</td>
                <td className="py-2 text-green-500">+$450</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;