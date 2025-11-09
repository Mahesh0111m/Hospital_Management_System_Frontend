import React, { useState } from "react";
import InputField from "../utils/InputField";
import SelectField from "../utils/SelectField";
import Button from "../utils/Button";
import { encrypt, decrypt } from "../../cryptography/EncryptAndDecrypt";
import axios from "axios";

const AddPatient = () => {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");

  const [errors, setErrors] = useState({
    name: "",
    age: "",
    gender: "",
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

  const handleAgeChange = (e) => {
    const value = e.target.value;
    setAge(value);
    setErrors((prev) => ({
      ...prev,
      age:
        value.trim() === ""
          ? "Age is required"
          : isNaN(value)
          ? "Age must be a number"
          : "",
    }));
  };

  const handleGenderChange = (e) => {
    const value = e.target.value;
    setGender(value);
    setErrors((prev) => ({
      ...prev,
      gender: value === "" ? "Please select a gender" : "",
    }));
  };

  // Validate on submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {
      name: name.trim() === "" ? "Name is required" : "",
      age:
        age.trim() === ""
          ? "Age is required"
          : isNaN(age)
          ? "Age must be a number"
          : "",
      gender: gender === "" ? "Please select a gender" : "",
    };

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some((err) => err !== "");
    if (hasErrors) return;

    console.log({ name, age, gender });
    const plainRequest = {
      name: name,
      age: age,
      gender: gender,
    };

        const salt = "test";
      const payload = await encrypt(plainRequest , salt); 
      console.log(payload);
    const data = { key: salt, data: payload };

    const headers = {
      "Content-Type": "application/json",
    };

    const response = await axios.post(
      "http://localhost:8080/api/patient",
      data,
      headers
    );
      console.log(response);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          Add New Patient
        </h2>

        <InputField
          label="Full Name"
          value={name}
          onChange={handleNameChange}
          placeholder="Enter patient's name"
        />
        {errors.name && (
          <p className="text-red-500 text-sm mb-2">{errors.name}</p>
        )}

        <InputField
          label="Age"
          type="number"
          value={age}
          onChange={handleAgeChange}
          placeholder="Enter patient's age"
        />
        {errors.age && (
          <p className="text-red-500 text-sm mb-2">{errors.age}</p>
        )}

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
        {errors.gender && (
          <p className="text-red-500 text-sm mb-2">{errors.gender}</p>
        )}

        <Button type="submit">Add Patient</Button>
      </form>
    </div>
  );
};

export default AddPatient;
