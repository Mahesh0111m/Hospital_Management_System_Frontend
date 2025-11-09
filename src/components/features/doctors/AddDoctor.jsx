import React, { useState } from "react";
import InputField from "../utils/InputField";
import SelectField from "../utils/SelectField";
import Button from "../utils/Button";
import { encrypt } from "../../cryptography/EncryptAndDecrypt";
import axios from "axios";

const AddDoctor = () => {
  const [name, setName] = useState("");
  const [speciality, setSpeciality] = useState("");

  const [errors, setErrors] = useState({
    name: "",
    speciality: "",
  });

  // Validation on change
  const handleNameChange = (e) => {
    const value = e.target.value;
    setName(value);
    setErrors((prev) => ({
      ...prev,
      name: value.trim() === "" ? "Name is required" : "",
    }));
  };

  const handleSpecialityChange = (e) => {
    const value = e.target.value;
    setSpeciality(value);
    setErrors((prev) => ({
      ...prev,
      speciality: value.trim() === "" ? "Speciality is required" : "",
    }));
  };

  // Validate on submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {
      name: name.trim() === "" ? "Name is required" : "",
      speciality: speciality.trim() === "" ? "Speciality is required" : "",
    };

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some((err) => err !== "");
    if (hasErrors) return;

    const plainRequest = {
      name: name,
      speciality: speciality,
    };

    const salt = "test";
    const payload = await encrypt(plainRequest, salt);
    const data = { key: salt, data: payload };

    const headers = {
      "Content-Type": "application/json",
    };

    try {
      const response = await axios.post(
        "http://localhost:8080/api/doctor",
        data,
        { headers }
      );
      console.log("Doctor added:", response.data);

      // Reset form
      setName("");
      setSpeciality("");
    } catch (err) {
      console.error("Error adding doctor:", err.response?.data || err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          Add New Doctor
        </h2>

        <InputField
          label="Full Name"
          value={name}
          onChange={handleNameChange}
          placeholder="Enter doctor's name"
        />
        {errors.name && (
          <p className="text-red-500 text-sm mb-2">{errors.name}</p>
        )}

        <InputField
          label="Speciality"
          value={speciality}
          onChange={handleSpecialityChange}
          placeholder="Enter doctor's speciality"
        />
        {errors.speciality && (
          <p className="text-red-500 text-sm mb-2">{errors.speciality}</p>
        )}

        <Button type="submit">Add Doctor</Button>
      </form>
    </div>
  );
};

export default AddDoctor;
