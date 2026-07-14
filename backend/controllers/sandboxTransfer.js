// controllers/sandboxTransfer.js
import axios from "axios";

const PAYSTACK = process.env.PAYSTACK_SECRET_KEY;

export const completeSandboxTransfer = async (req, res) => {
  const { transfer_code } = req.body;
  try {
    // Call Paystack finalize_transfer sandbox endpoint
    const response = await axios.post(
      "https://api.paystack.co/transfer/finalize_transfer",
      { transfer_code },
      { headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` } }
    );

    res.status(200).json(response.data);
  } catch (err) {
    res.status(500).json({ error: err.response?.data || err.message });
  }
};