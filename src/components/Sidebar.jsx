import React, { useState } from "react";
import {
  UserPlusIcon,
  ArrowRightOnRectangleIcon,
  HomeIcon,
  Bars3Icon,
  XMarkIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import useAuth from "./store/hooks/useAuth";

const Sidebar = () => {
  const { logout, role } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const [openSubmenus, setOpenSubmenus] = useState({});

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
    logout();
    navigate("/login", { replace: true });
    window.location.reload();
  };

  const toggleSubmenu = (label) => {
    setOpenSubmenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  // Determine dashboard route based on role
  const getDashboardRoute = () => {
    switch (role) {
      case "ADMIN":
        return "/admindashboard";
      case "PATIENTSUPERVISOR":
        return "/patientsupervisordashboard";
      case "DOCTORSUPERVISOR":
        return "/doctorsupervisordashboard";
      case "PATIENT":
        return "/patientdashboard";
      case "DOCTOR":
        return "/doctordashboard";
      default:
        return "/home";
    }
  };

  // Menu definitions per role
  const menuItems = [
    {
      label: "Dashboard",
      icon: <HomeIcon className="h-6 w-6" />,
      path: getDashboardRoute(), // dynamic route based on role
    },
    ...(role === "ADMIN"
      ? [
          {
            label: "Patients",
            icon: <UsersIcon className="h-6 w-6" />,
            submenu: [
              { label: "Add Patient", path: "/add/patient" },
              { label: "Get All Patients", path: "/get/patientslist" },
              { label: "Update Patient", path: "/update/patient" },
              { label: "Delete Patient", path: "/delete/patient" },
            ],
          },
          {
            label: "Doctors",
            icon: <UsersIcon className="h-6 w-6" />,
            submenu: [
              { label: "Add Doctor", path: "/add/doctor" },
              { label: "Get All Doctors", path: "/get/doctorslist" },
              { label: "Update Doctor", path: "/update/doctor" },
              { label: "Delete Doctor", path: "/delete/doctor" },
            ],
          },
          {
            label: "Patient Supervisors",
            icon: <UsersIcon className="h-6 w-6" />,
            submenu: [
              { label: "Add Supervisor", path: "/patient-supervisors/add" },
              {
                label: "Get All Supervisors",
                path: "/patient-supervisors/all",
              },
              {
                label: "Update Supervisor",
                path: "/patient-supervisors/update",
              },
              {
                label: "Delete Supervisor",
                path: "/patient-supervisors/delete",
              },
            ],
          },
          {
            label: "Doctor Supervisors",
            icon: <UsersIcon className="h-6 w-6" />,
            submenu: [
              { label: "Add Supervisor", path: "/doctor-supervisors/add" },
              { label: "Get All Supervisors", path: "/doctor-supervisors/all" },
              {
                label: "Update Supervisor",
                path: "/doctor-supervisors/update",
              },
              {
                label: "Delete Supervisor",
                path: "/doctor-supervisors/delete",
              },
            ],
          },
        ]
      : []),
    ...(role === "PATIENTSUPERVISOR"
      ? [
          {
            label: "Patients",
            icon: <UsersIcon className="h-6 w-6" />,
            submenu: [
              { label: "Get All Patients", path: "/get/patientslist" },
              { label: "Delete Patient", path: "/delete/patient" },
            ],
          },
        ]
      : []),
    ...(role === "DOCTORSUPERVISOR"
      ? [
          {
            label: "Doctors",
            icon: <UsersIcon className="h-6 w-6" />,
            submenu: [
              { label: "Get All Doctors", path: "/get/doctorslist" },
              { label: "Delete Doctor", path: "/delete/doctor" },
            ],
          },
        ]
      : []),

    ...(role === "PATIENT"
      ? [
          {
            label: "Appointments",
            icon: <UsersIcon className="h-6 w-6" />,
            submenu: [
              { label: "Book Appointment", path: "/book-appointment" },
              { label: "My Appointments", path: "/my-appointments" },
            ],
          },
        ]
      : []),

    ...(role === "DOCTOR"
      ? [
          {
            label: "Appointments",
            icon: <UsersIcon className="h-6 w-6" />,
            submenu: [
              { label: "My Appointments", path: "/doctor/availability" },
            ],
          },
        ]
      : []),
  ];

  return (
    <aside
      className={`${
        isOpen ? "w-64" : "w-16"
      } h-full bg-blue-900 text-white flex flex-col transition-all duration-300 overflow-y-auto`}
    >
      <div>
        {/* Toggle button */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-blue-700">
          <button className="cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? (
              <XMarkIcon className="h-6 w-6 text-white" />
            ) : (
              <Bars3Icon className="h-6 w-6 text-white" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-4 flex flex-col space-y-2 px-2">
          {menuItems.map((item) =>
            item.submenu ? (
              <div key={item.label}>
                <button
                  onClick={() => toggleSubmenu(item.label)}
                  className="cursor-pointer flex items-center space-x-3 py-2 px-2 rounded hover:bg-blue-700 w-full"
                >
                  {item.icon}
                  {isOpen && <span>{item.label}</span>}
                  {isOpen && (
                    <span className="ml-auto">
                      {openSubmenus[item.label] ? "▲" : "▼"}
                    </span>
                  )}
                </button>
                {openSubmenus[item.label] &&
                  isOpen &&
                  item.submenu.map((sub) => (
                    <button
                      key={sub.label}
                      onClick={() => navigate(sub.path)}
                      className="cursor-pointer flex items-center space-x-3 py-1 px-8 rounded hover:bg-blue-700 w-full text-sm"
                    >
                      <span>{sub.label}</span>
                    </button>
                  ))}
              </div>
            ) : (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className="cursor-pointer flex items-center space-x-3 py-2 px-2 rounded hover:bg-blue-700 w-full"
              >
                {item.icon}
                {isOpen && <span>{item.label}</span>}
              </button>
            )
          )}
        </nav>
      </div>

      {/* Logout */}
      <div className="px-2 pb-4 mt-auto">
        <button
          onClick={handleLogout}
          className="cursor-pointer flex items-center space-x-3 py-2 px-2 bg-red-500 rounded hover:bg-red-600 w-full"
        >
          <ArrowRightOnRectangleIcon className="h-6 w-6" />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
