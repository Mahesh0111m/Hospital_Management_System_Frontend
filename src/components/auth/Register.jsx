import React, { useState } from "react";
import InputField from "../features/utils/InputField";
import SelectField from "../features/utils/SelectField";
import Button from "../features/utils/Button";
import MessageModal from "../layouts/MessageModal";
import { encrypt, decrypt } from "../cryptography/EncryptAndDecrypt";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // ✅ FIXED import

const Register = () => {
  const navigate = useNavigate(); // ✅ use hook

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState(""); // "DOCTOR" or "PATIENT"
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [speciality, setSpeciality] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const showModal = (title, message) => {
    setModalTitle(title);
    setModalMessage(message);
    setIsModalOpen(true);
  };

  // explicit handlers
  const handleUsernameChange = (e) => setUsername(e.target.value);
  const handlePasswordChange = (e) => setPassword(e.target.value);
  const handleConfirmPasswordChange = (e) => setConfirmPassword(e.target.value);
  const handleRoleChange = (e) => setRole(e.target.value);
  const handleNameChange = (e) => setName(e.target.value);
  const handleGenderChange = (e) => setGender(e.target.value);
  const handleAgeChange = (e) => setAge(e.target.value);
  const handleSpecialityChange = (e) => setSpeciality(e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // client-side validation
    if (!username || !password || !confirmPassword || !role) {
      showModal("Error", "Username, password and role are required");
      return;
    }
    if (password !== confirmPassword) {
      showModal("Error", "Passwords do not match");
      return;
    }

    if (role === "PATIENT") {
      if (!name || !gender || age === "") {
        showModal("Error", "Name, gender and age are required for patient");
        return;
      }
      if (isNaN(age)) {
        showModal("Error", "Age must be a number");
        return;
      }
    }

    if (role === "DOCTOR") {
      if (!name || !speciality) {
        showModal("Error", "Name and speciality are required for doctor");
        return;
      }
    }

    try {
      setLoading(true);

      // build plain request object exactly as backend expects
      const plainRequest = {
        username,
        password,
        role,
        name,
      };

      if (role === "PATIENT") {
        plainRequest.gender = gender;
        plainRequest.age = Number(age);
      } else if (role === "DOCTOR") {
        plainRequest.speciality = speciality;
      }

      const salt = "test";
      const payload = await encrypt(plainRequest, salt);
      const data = { key: salt, data: payload };

      const headers = {
        "Content-Type": "application/json",
      };

      const response = await axios.post(
        "http://localhost:8080/auth/register",
        data,
        { headers }
      );

      // if backend responds encrypted like your other endpoints:
      if (response?.data?.data) {
        const decrypted = await decrypt(response.data.data, salt);
        showModal(
          "Success",
          decrypted.message ||
            "Registration successful! Redirecting to login page..."
        );

        // ✅ Redirect after 2 seconds
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        // fallback if backend returns plain JSON message
        showModal("Success", response.data?.message || "Registration complete");
      }

      // reset form on success
      setUsername("");
      setPassword("");
      setConfirmPassword("");
      setRole("");
      setName("");
      setGender("");
      setAge("");
      setSpeciality("");
    } catch (err) {
      console.error(err);
      const serverMsg = err.response?.data || err.message;
      showModal("Error", serverMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Register User
        </h2>

        <InputField
          label="Username"
          value={username}
          onChange={handleUsernameChange}
          placeholder="Enter username"
        />

        <InputField
          label="Password"
          type="password"
          value={password}
          onChange={handlePasswordChange}
          placeholder="Enter password"
        />

        <InputField
          label="Confirm Password"
          type="password"
          value={confirmPassword}
          onChange={handleConfirmPasswordChange}
          placeholder="Re-enter password"
        />

        <SelectField
          label="Role"
          value={role}
          onChange={handleRoleChange}
          options={[
            { label: "Select Role", value: "" },
            { label: "Doctor", value: "DOCTOR" },
            { label: "Patient", value: "PATIENT" },
            { label: "Admin", value: "ADMIN" },
            { label: "Patient Supervisor", value: "PATIENTSUPERVISOR" },
            { label: "Doctor Supervisor", value: "DOCTORSUPERVISOR" },
          ]}
        />

        {/* Conditional Fields */}
        {role === "DOCTOR" && (
          <>
            <InputField
              label="Name"
              value={name}
              onChange={handleNameChange}
              placeholder="Enter doctor's name"
            />
            <InputField
              label="Speciality"
              value={speciality}
              onChange={handleSpecialityChange}
              placeholder="Enter speciality"
            />
          </>
        )}

        {role === "PATIENT" && (
          <>
            <InputField
              label="Name"
              value={name}
              onChange={handleNameChange}
              placeholder="Enter patient name"
            />
            <InputField
              label="Age"
              type="number"
              value={age}
              onChange={handleAgeChange}
              placeholder="Enter age"
            />
            <SelectField
              label="Gender"
              value={gender}
              onChange={handleGenderChange}
              options={[
                { label: "Select Gender", value: "" },
                { label: "Male", value: "male" },
                { label: "Female", value: "female" },
                { label: "Other", value: "other" },
              ]}
            />
          </>
        )}

        <Button type="submit" disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </Button>
      </form>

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

export default Register;
