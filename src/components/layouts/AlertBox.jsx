// src/components/common/AlertBox.jsx
import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const colors = {
  success: "bg-green-100 text-green-800 border-green-300",
  error: "bg-red-100 text-red-800 border-red-300",
  info: "bg-blue-100 text-blue-800 border-blue-300",
  warning: "bg-yellow-100 text-yellow-800 border-yellow-300",
};

const AlertBox = ({ type = "info", message, onClose, autoClose = 4000 }) => {
  useEffect(() => {
    if (!autoClose) return;
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, autoClose);
    return () => clearTimeout(timer);
  }, [autoClose, onClose]);

  if (!message) return null;

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className={`fixed top-5 right-5 px-4 py-3 rounded-xl shadow-md border ${colors[type]} z-50 flex items-center justify-between gap-3 max-w-sm`}
        >
          <div className="text-sm font-medium leading-snug">{message}</div>
          <button
            onClick={onClose}
            className="text-lg font-bold leading-none hover:opacity-70"
          >
            ×
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AlertBox;
