import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import useAuth from "../store/hooks/useAuth";
import MessageModal from "../layouts/MessageModal";
import { decrypt } from "../cryptography/EncryptAndDecrypt";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [user_name, setUser_Name] = useState("");
  const [Password, setPassword] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  const showModal = (title, message) => {
    setModalTitle(title);
    setModalMessage(message);
    setIsModalOpen(true);
  };

const handleLogin = async (e) => {
  e.preventDefault();
  if (user_name === "" || Password === "") {
    showModal("Alert", "Both Fields are Required");
    return;
  }

  try {
    const response = await axios.post("http://localhost:8080/auth/login", {
      username: user_name,
      password: Password,
    });

    if (response.status === 200) {
      // Decrypt the response
      const decryptedText = await decrypt(response.data.data, "test");
      console.log(decryptedText);

      const { token, role , roleId , id} = decryptedText; // get role from backend
      login(token, role, roleId , id);

      if (role === "ADMIN") {
         navigate("/admindashboard");
      }
      else if (role === "DOCTORSUPERVISOR") {
        navigate("/doctorsupervisordashboard");
      }
      else if (role === "PATIENTSUPERVISOR") {
        navigate("/patientsupervisordashboard");
      }
      else if (role === "PATIENT") {
        navigate("/patientdashboard");
      }
      else {
      navigate("/doctordashboard");
      }
    }
  } catch (error) {
    showModal("Error", error.response?.data || error.message);
  }
};


  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 px-4">
      <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Welcome Back
        </h2>
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700">
              User Name
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              value={user_name}
              onChange={(e) => setUser_Name(e.target.value)}
              placeholder="Enter User Name"
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              value={Password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-xl shadow-md transition duration-200 cursor-pointer"
          >
            Sign In
          </button>
        </form>
        <p className="mt-6 text-sm text-center text-gray-600">
          Don't have an account?{" "}
          <a
            href="/register"
            className="text-blue-600 font-medium hover:underline"
          >
            Register here
          </a>
        </p>
      </div>
      {isModalOpen && (
        <MessageModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={modalTitle}
          message={modalMessage}
        />
      )}
    </div>
  );
};

export default Login;
