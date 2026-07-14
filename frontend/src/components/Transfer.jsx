import { useState, useEffect } from "react";
import axios from "axios";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaSpinner,
  FaChevronDown,
} from "react-icons/fa";
import { toast, Toaster } from "react-hot-toast";

const banks = [
  "Access Bank",
  "GTBank",
  "First Bank",
  "UBA",
  "Zenith Bank",
  "Opay",
  "PalmPay",
  "Kuda Bank",
  "Moniepoint",
];

const Transfer = () => {
  const [step, setStep] = useState(1);

  const [checking, setChecking] = useState(false);
  const [verifiedAccount, setVerifiedAccount] = useState(null);
  const [bankOpen, setBankOpen] = useState(false);

  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState("");
  const [pinLoading, setPinLoading] = useState(false);

  const [formData, setFormData] = useState({
    toAccountNumber: "",
    bank: "",
    amount: "",
    description: "",
  });

  // ================= HANDLE INPUT =================
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ================= VERIFY ACCOUNT =================
  useEffect(() => {
    const acc = formData.toAccountNumber;

    if (acc.length !== 10) {
      setVerifiedAccount(null);
      return;
    }

    setChecking(true);

    const timer = setTimeout(async () => {
      try {
        const token = localStorage.getItem("accessToken");

        const res = await axios.post(
          "http://localhost:5000/api/verify-account",
          { toAccountNumber: acc },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setVerifiedAccount(res.data);
      } catch {
        setVerifiedAccount(null);
        toast.error("Account not found");
      } finally {
        setChecking(false);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [formData.toAccountNumber]);

  // ================= TRANSFER =================
  const handleTransfer = async () => {
    try {
      if (!pin || pin.length !== 4) {
        toast.error("Enter valid 4-digit PIN");
        return;
      }

      setPinLoading(true);

      const token = localStorage.getItem("accessToken");

      const res = await axios.post(
        "http://localhost:5000/api/transfer",
        {
          ...formData,
          pin,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(res.data.message || "Transfer Successful 🎉");

      // RESET EVERYTHING
      setStep(1);
      setFormData({
        toAccountNumber: "",
        bank: "",
        amount: "",
        description: "",
      });
      setVerifiedAccount(null);
      setPin("");
      setShowPinModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Transfer failed");
    } finally {
      setPinLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col">
      <Toaster />

      {/* HEADER */}
      <div className="sticky top-0 bg-[#0f172a]/90 backdrop-blur-md px-4 py-4 flex justify-between border-b border-white/10">
        <button onClick={() => window.history.back()}>
          <FaArrowLeft />
        </button>
        <h1 className="font-semibold text-lg">Transfer</h1>
        <span className="text-emerald-400 text-sm">History</span>
      </div>

      <div className="flex-1 px-4 py-6 max-w-md mx-auto w-full space-y-6">

        {/* STEP 1 */}
        {step === 1 && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">

            <input
              name="toAccountNumber"
              value={formData.toAccountNumber}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                setFormData({ ...formData, toAccountNumber: value });
              }}
              placeholder="Account Number"
              className="w-full h-12 bg-white/10 px-4 rounded-xl"
            />

            {/* BANK */}
            <div className="relative">
              <button
                onClick={() => setBankOpen(!bankOpen)}
                className="w-full h-12 bg-white/10 px-4 flex justify-between rounded-xl"
              >
                <span>{formData.bank || "Select Bank"}</span>
                <FaChevronDown />
              </button>

              {bankOpen && (
                <div className="absolute w-full bg-[#111827] mt-2 rounded-xl border border-white/10 max-h-48 overflow-y-auto z-10">
                  {banks.map((bank) => (
                    <div
                      key={bank}
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, bank }));
                        setBankOpen(false);
                      }}
                      className="p-3 hover:bg-white/10 cursor-pointer"
                    >
                      {bank}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {checking && <p className="text-sm text-white/60">Checking...</p>}

            {verifiedAccount && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex gap-2">
                <FaCheckCircle className="text-emerald-400" />
                <div>
                  <p className="text-emerald-300 font-semibold">
                    {verifiedAccount.accountName}
                  </p>
                  <p className="text-xs text-white/60">Verified</p>
                </div>
              </div>
            )}

            <button
              disabled={!verifiedAccount || !formData.bank}
              onClick={() => setStep(2)}
              className="w-full h-12 bg-emerald-600 rounded-2xl disabled:opacity-40"
            >
              Continue
            </button>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">

            <input
              name="amount"
              type="number"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Amount"
              className="w-full h-12 bg-white/10 px-4 rounded-xl"
            />

            <input
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Note"
              className="w-full h-12 bg-white/10 px-4 rounded-xl"
            />

            <button
              onClick={() => setStep(3)}
              disabled={!formData.amount}
              className="w-full h-12 bg-emerald-600 rounded-2xl disabled:opacity-40"
            >
              Review
            </button>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">

            <p><b>Bank:</b> {formData.bank}</p>
            <p><b>Recipient:</b> {verifiedAccount?.accountName}</p>
            <p><b>Account:</b> {formData.toAccountNumber}</p>

            <p className="text-2xl font-bold">
              ₦{Number(formData.amount || 0).toLocaleString()}
            </p>

            <button
              onClick={() => setShowPinModal(true)}
              className="w-full h-12 bg-emerald-600 rounded-2xl"
            >
              Confirm & Send
            </button>
          </div>
        )}

        {/* PIN MODAL */}
        {showPinModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#111827] w-80 p-6 rounded-2xl space-y-4">

              <h2 className="text-center text-lg font-semibold">
                Enter PIN
              </h2>

              <input
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) =>
                  setPin(e.target.value.replace(/\D/g, "").slice(0, 4))
                }
                className="w-full h-12 bg-white/10 text-center text-xl tracking-widest rounded-xl"
              />

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowPinModal(false);
                    setPin("");
                  }}
                  className="flex-1 h-10 bg-white/10 rounded-xl"
                >
                  Cancel
                </button>

                <button
                  onClick={handleTransfer}
                  disabled={pin.length !== 4 || pinLoading}
                  className="flex-1 h-10 bg-emerald-600 rounded-xl flex justify-center items-center"
                >
                  {pinLoading ? (
                    <FaSpinner className="animate-spin" />
                  ) : (
                    "Send"
                  )}
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Transfer;