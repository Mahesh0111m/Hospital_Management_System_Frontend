import React, { useState, useRef, useEffect } from "react";
import useAuth from "./store/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import useNotificationListener from "../notification/NotificationComponent";
import { BellIcon, UserCircleIcon } from "@heroicons/react/24/outline";

const Navbar = () => {
  const { logout, role } = useAuth();
  const navigate = useNavigate();
  const { notifications, hasUnread, markRead } = useNotificationListener();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const dropdownRef = useRef(null);
  const profileRef = useRef(null);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
    logout();
    navigate("/login", { replace: true });
    window.location.reload();
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
    if (!showDropdown) markRead();
  };

  const toggleProfile = () => {
    setShowProfile(!showProfile);
  };

  // Close dropdowns if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="bg-white shadow-md py-3 px-6 flex items-center justify-between">
      {/* Logo */}
      <div className="flex items-center space-x-4">
        <h1 className="text-2xl font-bold text-gray-800">HMS</h1>
      </div>

      {/* Right section */}
      <div className="flex items-center space-x-6 relative">
        {/* Bell Icon */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={toggleDropdown}
            className="relative focus:outline-none"
          >
            <BellIcon className="w-7 h-7 text-gray-700 hover:text-gray-900 cursor-pointer" />
            {hasUnread && (
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse"></span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showDropdown && (
            <div className="absolute right-0 mt-3 w-80 bg-white shadow-xl border border-gray-200 rounded-xl z-50 overflow-hidden animate-fadeIn">
              <div className="p-3 font-semibold text-gray-800 border-b bg-gray-50">
                Notifications
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-3 text-gray-500 text-sm">
                    No notifications
                  </div>
                ) : (
                  notifications.map((n, idx) => (
                    <div
                      key={idx}
                      className="p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <p className="text-gray-800 font-medium">{n.subject}</p>
                      <p className="text-gray-600 text-sm">{n.content}</p>
                      <p className="text-gray-400 text-xs mt-1">
                        Type: {n.entityType}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Icon */}
        <div className="relative" ref={profileRef}>
          <button onClick={toggleProfile} className="focus:outline-none">
            <UserCircleIcon className="w-7 h-7 text-gray-700 hover:text-gray-900 cursor-pointer" />
          </button>

          {/* Profile Dropdown */}
          {showProfile && (
            <div className="absolute right-0 mt-3 w-52 bg-white shadow-xl border border-gray-200 rounded-xl z-50 animate-fadeIn">
              <div className="p-3 font-bold text-gray-800 border-b bg-gray-50">
                {role || "User"}
              </div>
              <div
                className="p-3 font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors text-center"
                //onClick={() => navigate("/profile/patient")}
              >
                Manage Profile
              </div>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white font-semibold px-3 py-1.5 rounded-lg transition duration-200 text-sm cursor-pointer"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
