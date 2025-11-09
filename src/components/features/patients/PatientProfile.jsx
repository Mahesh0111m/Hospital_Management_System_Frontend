import React, { useEffect, useState } from "react";
import axios from "axios";
import useAuth from "../../store/hooks/useAuth";
import { decrypt, encrypt } from "../../cryptography/EncryptAndDecrypt";

const PatientProfile = () => {
  const { token, id, role } = useAuth();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(false);

    const fetchPatientDetails = async () => {
      let url = "";

      if (role === "PATIENT") {
        url = `http://localhost:8080/api/patient/${id}`;
        
      } else if (role === "DOCTOR") {
        url = `http://localhost:8080/api/doctor/${id}`;
      } else {
        console.log("no profile ");
      }

      try {
        setLoading(true);
        const response = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const decryptedText = await decrypt(response.data.data, "test");
        setPatient(decryptedText);
      } catch (error) {
        console.error("Error fetching patient details:", error);
      } finally {
        setLoading(false);
      }
  };
  
  useEffect(() => {
    if (role !== null) {
         fetchPatientDetails();
      }     
    }, []);
  

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500 text-lg">Loading profile...</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500 text-lg">No profile data available</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg mt-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Patient Profile</h2>
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition duration-200"
          onClick={() => {
            // Navigate to update page
            window.location.href = `/update/patient/${patient.id}`;
          }}
        >
          Update Profile
        </button>
      </div>

      {/* Profile Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col">
          <span className="text-gray-500 font-medium">Patient ID</span>
          <span className="text-gray-800 font-semibold">
            {patient.roleId || "--"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-gray-500 font-medium">Name</span>
          <span className="text-gray-800 font-semibold">{patient.name}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-gray-500 font-medium">Gender</span>
          <span className="text-gray-800 font-semibold">{patient.gender}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-gray-500 font-medium">Age</span>
          <span className="text-gray-800 font-semibold">{patient.age}</span>
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
