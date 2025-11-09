import React from "react";
import { Route, Routes } from "react-router-dom";
import AddPatient from "../components/features/patients/AddPatient";
import Login from "../components/auth/Login";
import AddDoctor from "../components/features/doctors/AddDoctor";
import Home from "../components/Home";
import useAuth from "../components/store/hooks/useAuth";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Register from "../components/auth/Register";
import AdminDashboard from "../components/dashboards/AdminDashboard";
import PatientSupervisorDashboard from "../components/dashboards/PatientSupervisorDashboard";
import DoctorSupervisorDashboard from "../components/dashboards/DoctorSupervisorDashboard";
import PatientDashboard from "../components/dashboards/PatientDashboard";
import DoctorDashboard from "../components/dashboards/DoctorDashboard";
import PatientsList from "../components/features/patients/PatientsList";
import DoctorsList from "../components/features/doctors/DoctorsList";
import UpdatePatient from "../components/features/patients/UpdatePatient";
import Profile from "../components/features/profile/Profile";
import BookAppointment from "../components/features/appointments/BookAppointment";
import PatientAppointments from "../components/features/appointments/PatientAppointments";
import DoctorAvailability from "../components/features/doctors/DoctorAvailability";

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return (
      <div className="flex flex-col h-screen">
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <div className="flex-1 bg-gray-100  overflow-auto">
            <Routes>
              <Route path="/patient" element={<AddPatient />} />
              <Route path="/adddoctor" element={<AddDoctor />} />
              <Route path="/home" element={<Home />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/admindashboard" element={<AdminDashboard />} />
              <Route
                path="/doctorsupervisordashboard"
                element={<DoctorSupervisorDashboard />}
              />
              <Route
                path="/patientsupervisordashboard"
                element={<PatientSupervisorDashboard />}
              />
              <Route path="/doctordashboard" element={<DoctorDashboard />} />
              <Route
                path="/doctor/availability"
                element={<DoctorAvailability />}
              />
              <Route path="/get/doctorslist" element={<DoctorsList />} />
              <Route path="/patientdashboard" element={<PatientDashboard />} />
              <Route path="/get/patientslist" element={<PatientsList />} />
              <Route path="/update/patient" element={<UpdatePatient />} />
              <Route path="/book-appointment" element={<BookAppointment />} />
              <Route
                path="/my-appointments"
                element={<PatientAppointments />}
              />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
};

export default AppRoutes;
