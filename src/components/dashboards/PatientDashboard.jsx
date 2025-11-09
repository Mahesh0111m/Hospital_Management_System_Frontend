import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { decrypt } from "../cryptography/EncryptAndDecrypt";
import useAuth from "../store/hooks/useAuth";
import ReactLoading from "react-loading";

const PatientDashboard = () => {
  const navigate = useNavigate();
  const { id: patientId } = useAuth();
  const [totalAppointments, setTotalAppointments] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = sessionStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // Fetch appointment count
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const resp = await axios.get(
          `http://localhost:8080/api/appointment/${patientId}`,
          { headers }
        );

        let data = resp.data;
        if (data?.data) {
          const decrypted = await decrypt(data.data, "test");
          data = Array.isArray(decrypted) ? decrypted : [];
        }

        setTotalAppointments(Array.isArray(data) ? data.length : 0);
      } catch (err) {
        console.error("Failed to load appointments:", err);
        setError("Unable to fetch appointments count.");
        setTotalAppointments(0);
      } finally {
        setLoading(false);
      }
    };

    if (patientId) fetchAppointments();
  }, [patientId]);

  const cards = [
    {
      title: "My Appointments",
      subtitle: "View & manage your scheduled visits",
      count: totalAppointments,
      onClick: () => navigate("/my-appointments"),
      color: "from-blue-500 to-indigo-600",
      icon: "📅",
    },
    {
      title: "My Profile",
      subtitle: "Update your personal details",
      count: "-",
      onClick: () => navigate("/profile"),
      color: "from-emerald-500 to-teal-600",
      icon: "👤",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 py-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto text-center mb-10">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-3">
          Patient Dashboard
        </h1>
        <p className="text-gray-600 text-lg">
          Manage your appointments and profile at one place
        </p>
      </div>

      {error && (
        <div className="max-w-2xl mx-auto mb-6 text-center bg-red-100 border border-red-300 text-red-700 py-2 px-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {cards.map((card, idx) => (
          <div
            key={idx}
            onClick={card.onClick}
            className={`relative overflow-hidden bg-gradient-to-br ${card.color} text-white rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 cursor-pointer`}
          >
            <div className="absolute inset-0 bg-black/10 backdrop-blur-sm"></div>
            <div className="relative z-10 p-6 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between mb-3">
                <div className="text-4xl">{card.icon}</div>
                {loading ? (
                  <ReactLoading
                    type="spin"
                    color="#fff"
                    height={28}
                    width={28}
                  />
                ) : (
                  <div className="text-4xl font-extrabold drop-shadow-md">
                    {card.count ?? "-"}
                  </div>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-semibold">{card.title}</h2>
                <p className="text-sm opacity-90 mt-1">{card.subtitle}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PatientDashboard;
