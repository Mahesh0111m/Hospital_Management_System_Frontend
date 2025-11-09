    import React, { useEffect, useState } from "react";
    import axios from "axios";
    import useAuth from "../../store/hooks/useAuth";
    import { decrypt } from "../../cryptography/EncryptAndDecrypt";

    const PatientsList = () => {
    const { token } = useAuth();
    console.log(token);
    const [patients, setPatients] = useState([]);
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(false);

    const fetchPatients = async () => {
        try {
        setLoading(true);
        const response = await axios.get(
            `http://localhost:8080/api/patient?page=${page}&size=${size}`,
            {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            }
        );
        const decryptedText = await decrypt(response.data.data, "test");
        setPatients(decryptedText.content);
        console.log(decryptedText);
        setTotalPages(decryptedText.totalPages);
        console.log(response);
        } catch (error) {
        console.error("Error fetching patients:", error);
        } finally {
        setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatients();
    }, [page, size]);

    return (
        <div className="p-6 bg-white w-full max-w-7xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Patients List</h2>

        {loading ? (
            <p className="text-gray-500">Loading patients...</p>
        ) : (
            <div className="overflow-x-auto  border border-gray-200 max-h-[22rem]">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-blue-100 sticky top-0">
                <tr>
                    <th className="px-6 py-3 text-left text-gray-700 font-medium uppercase tracking-wider">
                    #
                    </th>
                    <th className="px-6 py-3 text-left text-gray-700 font-medium uppercase tracking-wider">
                    Patient ID
                    </th>
                    <th className="px-6 py-3 text-left text-gray-700 font-medium uppercase tracking-wider">
                    Name
                    </th>
                    <th className="px-6 py-3 text-left text-gray-700 font-medium uppercase tracking-wider">
                    Gender
                    </th>
                    <th className="px-6 py-3 text-left text-gray-700 font-medium uppercase tracking-wider">
                    Age
                    </th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                {patients.map((patient, idx) => (
                    <tr
                    key={patient.id}
                    className="hover:bg-blue-50 transition-colors"
                    >
                    <td className="px-6 py-3">{idx + 1 + page * size}</td>
                    <td className="px-6 py-3 font-medium text-gray-800">
                        {patient.roleId}
                    </td>
                    <td className="px-6 py-3 text-gray-700">{patient.name}</td>
                    <td className="px-6 py-3 text-gray-700">{patient.gender}</td>
                    <td className="px-6 py-3 text-gray-700">{patient.age}</td>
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

    export default PatientsList;
