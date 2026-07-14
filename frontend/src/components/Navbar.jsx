import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { FaBell } from "react-icons/fa";
import axios from "axios";
import mockNotifications from "../mock/notifications";

const Navbar = () => {
  const [notifications, setNotifications] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [user, setUser] = useState("User");
  const dropdownRef = useRef(null);

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("accessToken");

        if (!token) return;

        const res = await axios.get("http://localhost:5000/api/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(res.data?.fullName?.split(" ")[0] || "User");
      } catch (err) {
        console.error("Profile fetch error:", err.message);
      }
    };

    fetchProfile();

    // Load mock notifications
    setNotifications(mockNotifications || []);

    // Fake incoming notifications (safe limit)
    const interval = setInterval(() => {
      const newNotification = {
        id: Date.now(),
        message: "You received ₦2,000",
        read: false,
      };

      setNotifications((prev) => {
        const updated = [newNotification, ...prev];
        return updated.slice(0, 20); // prevent overflow
      });
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read: true }))
    );
  };

  return (
    <nav className="bg-[#0F172A] text-white flex justify-between items-center px-6 py-4 sticky top-0 z-50 shadow-lg border-b border-emerald-500/20">

      {/* User Section */}
      <div className="flex items-center space-x-3">
        <Link to="/profile">
          <img
            src="https://i.pravatar.cc/150?img=12"
            alt="Avatar"
            className="w-10 h-10 rounded-full border-2 border-emerald-400 cursor-pointer"
          />
        </Link>

        <span className="text-sm tracking-wide">
          Hi,{" "}
          <span className="text-emerald-400 font-semibold">
            {user}
          </span>
        </span>
      </div>

      {/* Notification Section */}
      <div className="relative" ref={dropdownRef}>
        <FaBell
          className="text-2xl cursor-pointer hover:text-emerald-400 transition"
          onClick={() => setDropdownOpen((prev) => !prev)}
        />

        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}

        {/* Dropdown */}
        {dropdownOpen && (
          <div className="absolute right-0 mt-3 w-80 bg-white text-gray-800 rounded-2xl shadow-xl overflow-hidden">

            <div className="flex justify-between items-center px-4 py-3 border-b">
              <span className="font-semibold text-gray-700">
                Notifications
              </span>

              <button
                className="text-sm text-emerald-600 hover:underline"
                onClick={markAllRead}
              >
                Mark all read
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-4 text-gray-500 text-sm">
                  No notifications
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-4 py-3 border-b transition ${
                      n.read ? "bg-gray-50" : "bg-white"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-sm">{n.message}</span>

                      {!n.read && (
                        <span className="text-xs text-emerald-500 font-semibold">
                          New
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;