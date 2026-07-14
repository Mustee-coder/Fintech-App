import React, { useState } from "react";
import { toast } from "react-hot-toast";
import axios from "axios";

const TransferForm = ({ onTransferSuccess }) => {
  const [toAccountNumber, setToAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTransfer = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!toAccountNumber || toAccountNumber.length !== 10) {
      return toast.error("Enter valid 10-digit account number");
    }

    if (!amount || Number(amount) <= 0) {
      return toast.error("Enter valid amount");
    }

    if (!pin || pin.length < 4) {
      return toast.error("Invalid PIN");
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("accessToken");

      if (!token) {
        toast.error("Session expired. Please login again.");
        return;
      }

      const res = await axios.post(
        "http://localhost:5000/api/transfer",
        {
          toAccountNumber,
          amount: Number(amount), // FIXED
          pin,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(res.data.message || "Transfer successful 🎉");

      // update parent wallet
      if (onTransferSuccess && res.data.balance !== undefined) {
        onTransferSuccess(res.data.balance);
      }

      // reset
      setToAccountNumber("");
      setAmount("");
      setPin("");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Transfer failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleTransfer}
      className="bg-white p-4 rounded-lg shadow mt-6"
    >
      <h3 className="text-gray-700 font-semibold mb-2">
        Internal Transfer
      </h3>

      <input
        type="text"
        placeholder="Receiver Account Number"
        value={toAccountNumber}
        onChange={(e) =>
          setToAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
        }
        className="w-full mb-2 p-2 border rounded"
      />

      <input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="w-full mb-2 p-2 border rounded"
      />

      <input
        type="password"
        placeholder="Transaction PIN"
        value={pin}
        onChange={(e) =>
          setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
        }
        className="w-full mb-2 p-2 border rounded"
      />

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition"
      >
        {loading ? "Processing..." : "Transfer"}
      </button>
    </form>
  );
};

export default TransferForm;