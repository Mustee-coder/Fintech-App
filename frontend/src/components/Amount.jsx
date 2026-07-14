

  {/* Amount */}
        <input
          type="number"
          name="amount"
          placeholder="Amount (₦)"
          value={formData.amount}
          onChange={handleChange}
          className="w-full mb-4 h-12 px-4 rounded-xl bg-white/5 border border-white/10 outline-none focus:border-emerald-500"
        />

        {/* Description */}
        <input
          type="text"
          name="description"
          placeholder="Note (optional)"
          value={formData.description}
          onChange={handleChange}
          className="w-full mb-6 h-12 px-4 rounded-xl bg-white/5 border border-white/10 outline-none focus:border-emerald-500"
        />

        {/* Button */}
        <button
          type="submit"
          disabled={loading || !verifiedAccount}
          className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-600 to-green-500 hover:scale-[1.02] transition flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <FaSpinner className="animate-spin" />
          ) : (
            <>
              <FaPaperPlane />
              Send Money
            </>
          )}
        </button>