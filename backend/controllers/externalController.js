import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

// =============================
// 1️⃣ Create Recipient
// =============================
export const createRecipient = async (req, res) => {
  try {
    const { name, account_number, bank_code } = req.body;
    if (!name || !account_number || !bank_code) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const response = await axios.post(
      "https://api.paystack.co/transferrecipient",
      {
        type: "nuban",
        name,
        account_number,
        bank_code,
        currency: "NGN",
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.status(200).json(response.data);
  } catch (error) {
    console.error("Create recipient error:", error.response?.data || error.message);
    res.status(500).json({ error: error.response?.data || error.message });
  }
};

// =============================
// 2️⃣ Make Transfer
// =============================
export const makeTransfer = async (req, res) => {
  try {
    const { amount, recipient_code, reason } = req.body;
    if (!amount || !recipient_code) {
      return res.status(400).json({ message: "Amount and recipient_code are required" });
    }

    const response = await axios.post(
      "https://api.paystack.co/transfer",
      {
        source: "balance",
        amount,
        recipient: recipient_code,
        reason: reason || "Transfer",
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.status(200).json(response.data);
  } catch (error) {
    console.error("Make transfer error:", error.response?.data || error.message);
    res.status(500).json({ error: error.response?.data || error.message });
  }
};

// =============================
// 3️⃣ Verify Transfer
// =============================
export const verifyTransfer = async (req, res) => {
  try {
    const { transfer_code } = req.params;
    if (!transfer_code) return res.status(400).json({ message: "transfer_code is required" });

    const response = await axios.get(
      `https://api.paystack.co/transfer/${transfer_code}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    res.status(200).json(response.data);
  } catch (error) {
    console.error("Verify transfer error:", error.response?.data || error.message);
    res.status(500).json({ error: error.response?.data || error.message });
  }
};

// =============================
// 4️⃣ Complete Transfer (Sandbox Simulation)
// =============================
export const completeTransfer = async (req, res) => {
  try {
    const { transfer_code } = req.body;
    if (!transfer_code) return res.status(400).json({ message: "transfer_code is required" });

    // Sandbox simulation (no DB needed)
    res.json({
      message: "Transfer completed (sandbox simulation)",
      data: {
        transfer_code,
        status: "success",
        transferred_at: new Date(),
      },
    });
  } catch (err) {
    console.error("Complete transfer error:", err);
    res.status(500).json({ message: "Failed to complete transfer" });
  }
};