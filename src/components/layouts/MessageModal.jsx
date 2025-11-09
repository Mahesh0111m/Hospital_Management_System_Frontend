import React from "react";
import { XMarkIcon } from "@heroicons/react/24/solid";

const MessageModal = ({ isOpen, onClose, title, message }) => {
  if (!isOpen) return null;

  const colorMap = {
    success: {
      headerBg: "bg-green-100",
      text: "text-green-800",
    },
    error: {
      headerBg: "bg-red-100",
      text: "text-red-800",
    },
    alert: {
      headerBg: "bg-yellow-100",
      text: "text-yellow-800",
    },
    info: {
      headerBg: "bg-blue-100",
      text: "text-blue-800",
    },
  };

  const type = title?.toLowerCase() || "info";
  const colors = colorMap[type] || colorMap["info"];

  return (
    <div className="fixed inset-0 z-50 flex justify-center items-start bg-black/10">
      <div className="mt-20 w-full max-w-md mx-4 bg-white rounded-lg shadow border border-gray-200">
        <div
          className={`flex justify-between items-center px-4 py-2 rounded-t-md ${colors.headerBg}`}
        >
          <h2 className={`text-base font-semibold ${colors.text}`}>{title}</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full bg-red-200 hover:bg-red-300"
          >
            <XMarkIcon className="h-5 w-5 text-red-700" />
          </button>
        </div>
        <div className="px-4 py-3">
          <p className="text-sm text-gray-800">{message}</p>
        </div>
      </div>
    </div>
  );
};

export default MessageModal;
