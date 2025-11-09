import React, { useEffect, useState } from "react";
import axios from "axios";
import useAuth from "../../store/hooks/useAuth";
import { decrypt } from "../../cryptography/EncryptAndDecrypt";

const DoctorsList = () => {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:8080/api/doctor?page=${page}&size=${size}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const decryptedText = await decrypt(response.data.data, "test");
      setDoctors(decryptedText.content);
      setTotalPages(decryptedText.totalPages);
    } catch (error) {
      console.error("Error fetching doctors:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [page, size]);

  return (
    <div className="p-6 bg-white w-full max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Doctors List</h2>

      {loading ? (
        <p className="text-gray-500">Loading doctors...</p>
      ) : (
        <div className="overflow-x-auto border border-gray-200 max-h-[22rem]">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-blue-100 sticky top-0">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700 font-medium uppercase tracking-wider">
                  #
                </th>
                <th className="px-6 py-3 text-left text-gray-700 font-medium uppercase tracking-wider">
                  Doctor ID
                </th>
                <th className="px-6 py-3 text-left text-gray-700 font-medium uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-gray-700 font-medium uppercase tracking-wider">
                  Speciality
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {doctors.map((doctor, idx) => (
                <tr
                  key={doctor.id}
                  className="hover:bg-blue-50 transition-colors"
                >
                  <td className="px-6 py-3">{idx + 1 + page * size}</td>
                  <td className="px-6 py-3 font-medium text-gray-800">
                    {doctor.roleId}
                  </td>
                  <td className="px-6 py-3 text-gray-700">{doctor.name}</td>
                  <td className="px-6 py-3 text-gray-700">{doctor.speciality}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-between items-center mt-6">
        <button
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            page === 0
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          Previous
        </button>
        <span className="text-gray-700 font-medium">
          Page {page + 1} of {totalPages}
        </span>
        <button
          disabled={page + 1 >= totalPages}
          onClick={() => setPage(page + 1)}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            page + 1 >= totalPages
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default DoctorsList;
