import React, { useEffect, useState } from "react";
import axios from "axios";
import useAuth from "../../store/hooks/useAuth";
import { useParams, useNavigate } from "react-router-dom";

const UpdatePatient = () => {
  const { token } = useAuth();
  const { id } = useParams(); // patient ID from route
  const navigate = useNavigate();

  const [patient, setPatient] = useState({
    name: "",
    gender: "",
    age: "",
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Fetch patient data on mount
  const fetchPatient = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/patient/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setPatient({
        name: response.data.name || "",
        gender: response.data.gender || "",
        age: response.data.age || "",
      });
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch patient details.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPatient((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await axios.put(`http://localhost:8080/api/patient/${id}`, patient, {
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate("/patients/all"); // go back to patients list
    } catch (err) {
      console.error(err);
      setError("Failed to update patient.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return <p className="text-gray-500">Loading patient details...</p>;

  return (
    <div className="max-w-3xl mx-auto bg-white shadow-md rounded-lg p-6 mt-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Update Patient</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div className="flex flex-col">
          <label className="text-gray-700 font-medium mb-1" htmlFor="name">
            Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={patient.name}
            onChange={handleChange}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Gender */}
        <div className="flex flex-col">
          <label className="text-gray-700 font-medium mb-1" htmlFor="gender">
            Gender
          </label>
          <select
            id="gender"
            name="gender"
            value={patient.gender}
            onChange={handleChange}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Age */}
        <div className="flex flex-col">
          <label className="text-gray-700 font-medium mb-1" htmlFor="age">
            Age
          </label>
          <input
            type="number"
            id="age"
            name="age"
            value={patient.age}
            onChange={handleChange}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            min={0}
            required
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className={`px-6 py-2 rounded-lg text-white font-semibold transition ${
              submitting
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {submitting ? "Updating..." : "Update Patient"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdatePatient;
