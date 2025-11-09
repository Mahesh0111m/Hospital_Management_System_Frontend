import React, { useEffect, useState } from "react";
import axios from "axios";
import useAuth from "../../store/hooks/useAuth";
import { decrypt, encrypt } from "../../cryptography/EncryptAndDecrypt";
import ReactLoading from "react-loading";
import { motion } from "framer-motion";

const Profile = () => {
  const { token, id, role } = useAuth(); // "PATIENT" or "DOCTOR"
  const [data, setData] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [message, setMessage] = useState("");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // === Fetch Profile ===
  const fetchProfile = async () => {
    if (!role || !id) return;
    const baseUrl =
      role === "PATIENT"
        ? `http://localhost:8080/api/patient/${id}`
        : `http://localhost:8080/api/doctor/${id}`;

    try {
      setLoading(true);
      const response = await axios.get(baseUrl, { headers });
      const decrypted = await decrypt(response.data.data, "test");
      setData(decrypted);
      setFormData(decrypted);
    } catch (err) {
      console.error("Error fetching profile:", err);
      setMessage("Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [role]);

  // === Update Profile ===
  const handleSave = async () => {
    const baseUrl =
      role === "PATIENT"
        ? `http://localhost:8080/api/patient/${data.id}`
        : `http://localhost:8080/api/doctor/${data.id}`;

    try {
      setSaving(true);
      const encrypted = await encrypt(formData, "test");
      const response = await axios.put(baseUrl, encrypted, { headers });
      const decrypted = await decrypt(response.data.data, "test");

      setData(decrypted);
      setFormData(decrypted);
      setEditMode(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      console.error("Error updating profile:", err);
      setMessage("Failed to update profile.");
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(""), 4000);
    }
  };

  // === Field Mapping ===
  const fields =
    role === "PATIENT"
      ? [
          { key: "id", label: "Patient ID", disabled: true },
          { key: "name", label: "Full Name" },
          { key: "gender", label: "Gender" },
          { key: "age", label: "Age" },
          { key: "email", label: "Email Address" },
          { key: "phoneNumber", label: "Phone Number" },
        ]
      : [
          { key: "id", label: "Doctor ID", disabled: true },
          { key: "name", label: "Full Name" },
          { key: "speciality", label: "Specialization" },
          { key: "email", label: "Email Address" },
          { key: "phoneNumber", label: "Phone Number" },
        ];

  // === Loading Spinner ===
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

  if (!data)
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <p className="text-gray-600 text-lg">No profile data found.</p>
      </div>
    );

  // === UI ===
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 py-12 px-4">
      <motion.div
        className="max-w-3xl mx-auto bg-white shadow-xl rounded-3xl p-8 md:p-10 border border-gray-100"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-3 sm:mb-0">
            {role === "PATIENT" ? "Patient" : "Doctor"} Profile
          </h2>

          {!editMode ? (
            <button
              onClick={() => setEditMode(true)}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold cursor-pointer transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Edit Profile
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setEditMode(false);
                  setFormData(data);
                }}
                className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 rounded-xl font-medium cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold cursor-pointer flex items-center gap-2 shadow-sm hover:shadow-md transition-all"
              >
                {saving ? (
                  <ReactLoading
                    type="spin"
                    color="#fff"
                    height={18}
                    width={18}
                  />
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          )}
        </div>

        {/* Message Box */}
        {message && (
          <motion.div
            className={`text-center text-sm mb-5 p-3 rounded-lg ${
              message.includes("Failed")
                ? "bg-red-100 text-red-700 border border-red-200"
                : "bg-green-100 text-green-700 border border-green-200"
            }`}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {message}
          </motion.div>
        )}

        {/* Profile Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-2">
          {fields.map((field) => (
            <div key={field.key} className="flex flex-col">
              <span className="text-gray-500 font-medium mb-1">
                {field.label}
              </span>
              {editMode && !field.disabled ? (
                <input
                  type="text"
                  className="border border-gray-300 rounded-xl px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  value={formData[field.key] || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, [field.key]: e.target.value })
                  }
                />
              ) : (
                <span className="text-gray-800 font-semibold bg-gray-50 border border-gray-100 rounded-xl px-3 py-2">
                  {formData[field.key] || "--"}
                </span>
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
