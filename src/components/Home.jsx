import React from "react";

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 px-4">
      <h1 className="text-4xl font-bold text-gray-800 mb-6 text-center">
        Welcome to Hospital Management System
      </h1>
      <p className="text-lg text-gray-700 text-center max-w-xl">
        Manage patients, doctors, and appointments efficiently. Use the sidebar
        to navigate through your features based on your role.
      </p>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
        <div className="bg-white p-6 rounded-2xl shadow-md text-center">
          <h3 className="text-xl font-semibold mb-2">Patients</h3>
          <p className="text-gray-600 text-lg">—</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-md text-center">
          <h3 className="text-xl font-semibold mb-2">Doctors</h3>
          <p className="text-gray-600 text-lg">—</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-md text-center">
          <h3 className="text-xl font-semibold mb-2">Appointments</h3>
          <p className="text-gray-600 text-lg">—</p>
        </div>
      </div>      
    </div>
  );
};

export default Home;