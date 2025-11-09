import React from "react";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const cards = [
    { title: "Patients", count: 120, action: () => navigate("/patients") },
    { title: "Doctors", count: 35, action: () => navigate("/doctors") },
    {
      title: "Appointments",
      count: 200,
      action: () => navigate("/appointments"),
    },
    { title: "Supervisors", count: 10, action: () => navigate("/supervisors") },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6">
      <h1 className="text-4xl font-bold text-gray-800 mb-6 text-center">
        Admin Dashboard
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {cards.map((card, idx) => (
          <div
            key={idx}
            onClick={card.action}
            className="bg-white shadow-lg rounded-2xl p-6 cursor-pointer hover:shadow-2xl transition duration-300 transform hover:-translate-y-1"
          >
            <p className="text-gray-400 text-sm mb-2">Card</p>
            <h2 className="text-2xl font-bold text-gray-800">{card.title}</h2>
            <p className="text-3xl font-extrabold text-gray-700 mt-4">
              {card.count}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
