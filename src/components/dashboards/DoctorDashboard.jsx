import React from "react";
import { useNavigate } from "react-router-dom";

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const cards = [
    {
      title: "Assigned Patients",
      count: 30,
      action: () => navigate("/my-patients"),
    },
    { title: "My Schedule", count: "-", action: () => navigate("/schedule") },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6">
      <h1 className="text-4xl font-bold text-gray-800 mb-6 text-center">
        Doctor Dashboard
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {cards.map((card, idx) => (
          <div
            key={idx}
            onClick={card.action}
            className="bg-white shadow-lg rounded-2xl p-6 cursor-pointer hover:shadow-2xl transition duration-300 transform hover:-translate-y-1"
          >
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

export default DoctorDashboard;
