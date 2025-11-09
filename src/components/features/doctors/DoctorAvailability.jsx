import React, { useEffect, useState } from "react";
import axios from "axios";
import useAuth from "../../store/hooks/useAuth";
import { decrypt, encrypt } from "../../cryptography/EncryptAndDecrypt";
import { motion } from "framer-motion";
import ReactLoading from "react-loading";
import { Trash2 } from "lucide-react";

const DoctorAvailability = () => {
  const { id, token } = useAuth(); // doctor id
  const [availabilities, setAvailabilities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // Fetch doctor slots
  const fetchSlots = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:8080/api/appointment/doctor/${id}`,
        { headers }
      );
      const decrypted = await decrypt(res.data.data, "test");
      setAvailabilities(decrypted);
    } catch (err) {
      console.error("Error fetching availability:", err);
      setMessage("Failed to load availability slots.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  // Delete slot
  const handleDelete = async (appointment) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?"))
      return;
    try {
      await axios.delete(
        `http://localhost:8080/api/doctor/${id}/appointment/${appointment}`,
        { headers }
      );
      setAvailabilities((prev) => prev.filter((a) => a.id !== appointment));
      setMessage("Appointment deleted successfully.");
    } catch (err) {
      console.error(err);
      alert("Failed to delete appointment.");
    } finally {
      setTimeout(() => setMessage(""), 4000);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <ReactLoading
          type="spinningBubbles"
          color="#2563eb"
          height={80}
          width={80}
        />
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-6">
      <motion.div
        className="max-w-5xl mx-auto bg-white shadow-lg rounded-3xl p-8"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">My Appointments</h1>
          <button
            onClick={fetchSlots}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all cursor-pointer"
          >
            Refresh
          </button>
        </div>

        {message && (
          <motion.div
            className={`text-center mb-4 p-3 rounded-lg ${
              message.includes("Failed")
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {message}
          </motion.div>
        )}

        {availabilities.length === 0 ? (
          <p className="text-center text-gray-600 mt-10">
            No availability slots found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 rounded-xl overflow-hidden">
              <thead className="bg-gray-100 text-gray-700 font-semibold">
                <tr>
                  <th className="p-3 text-left">Date</th>
                  <th className="p-3 text-left">Start Time</th>
                  <th className="p-3 text-left">End Time</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {availabilities.map((slot) => (
                  <tr
                    key={slot.id}
                    className="border-t hover:bg-gray-50 transition-all"
                  >
                    <td className="p-3">{slot.date}</td>
                    <td className="p-3">{slot.startTime}</td>
                    <td className="p-3">{slot.endTime}</td>
                    <td className="p-3 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          slot.active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {slot.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-3 text-center flex gap-3 justify-center">
                      <button
                        onClick={() => handleDelete(slot.id)}
                        className="text-red-600 hover:text-red-800 cursor-pointer"
                        title="Delete Appointment"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default DoctorAvailability;
