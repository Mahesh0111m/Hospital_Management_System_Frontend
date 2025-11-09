import React, { useEffect, useState } from "react";
import axios from "axios";
import { decrypt } from "../../cryptography/EncryptAndDecrypt";
import useAuth from "../../store/hooks/useAuth";
import { motion, AnimatePresence } from "framer-motion";
import ReactLoading from "react-loading";
import AlertBox from "../../layouts/AlertBox";

const PatientAppointments = () => {
  const { id: patientId } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [alert, setAlert] = useState({ type: "", message: "" });

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedDoctorForReschedule, setSelectedDoctorForReschedule] =
    useState(null);
  const [slotsForDoctor, setSlotsForDoctor] = useState([]);
  const [loadingSlotsForDoctor, setLoadingSlotsForDoctor] = useState(false);
  const [reschedulingSlotId, setReschedulingSlotId] = useState(null);
  const [deleteLoadingId, setDeleteLoadingId] = useState(null);

  const token = sessionStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const makeDateTime = (dateStr, timeStr) => {
    if (!dateStr) return null;
    if (timeStr) return new Date(`${dateStr}T${timeStr}:00`);
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const isEditable = (appt) => {
    if (!appt || !appt.date) return false;
    const dt = makeDateTime(appt.date, appt.startTime);
    if (!dt) return false;
    const nowPlus6 = new Date(Date.now() + 6 * 60 * 60 * 1000);
    return dt >= nowPlus6;
  };

  // === Fetch Appointments ===
  const fetchAppointments = async () => {
    setLoadingAppointments(true);
    try {
      const resp = await axios.get(
        `http://localhost:8080/api/appointment/patient/${patientId}`,
        { headers }
      );
      if (resp.data && resp.data.data) {
        const decrypted = await decrypt(resp.data.data, "test");
        setAppointments(Array.isArray(decrypted) ? decrypted : []);
      } else setAppointments(resp.data || []);
    } catch (err) {
      console.error("Error loading appointments:", err);
      setAlert({
        type: "error",
        message: "Failed to load appointments. Please try again.",
      });
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    if (patientId) fetchAppointments();
  }, [patientId]);

  // === Delete Appointment ===
  const handleDelete = async (appointment) => {
    if (!appointment) return;
    setAlert({
      type: "info",
      message: `Cancelling appointment ${appointment.appointmentCode}...`,
    });
    setDeleteLoadingId(appointment.id);
    try {
      await axios.delete(
        `http://localhost:8080/api/appointment/${appointment.id}`,
        { headers }
      );
      setAppointments((prev) => prev.filter((a) => a.id !== appointment.id));
      setAlert({
        type: "success",
        message: `Appointment ${appointment.appointmentCode} cancelled successfully.`,
      });
    } catch (err) {
      console.error("Delete error:", err);
      setAlert({
        type: "error",
        message: "Failed to cancel appointment. Please try again.",
      });
    } finally {
      setDeleteLoadingId(null);
    }
  };

  // === Reschedule Flow ===
  const openReschedule = async (appointment) => {
    setSelectedAppointment(appointment);
    setShowRescheduleModal(true);
    setSelectedDoctorForReschedule(null);
    setSlotsForDoctor([]);
    setLoadingDoctors(true);
    try {
      const resp = await axios.get(
        `http://localhost:8080/api/doctor?page=0&size=1000`,
        { headers }
      );
      const decrypted =
        resp.data && resp.data.data
          ? await decrypt(resp.data.data, "test")
          : resp.data;
      setDoctors(decrypted.content || decrypted || []);
    } catch (err) {
      console.error("Error loading doctors:", err);
      setAlert({
        type: "error",
        message: "Failed to load doctors for reschedule.",
      });
    } finally {
      setLoadingDoctors(false);
    }
  };

  const onSelectDoctorForReschedule = async (doctor) => {
    setSelectedDoctorForReschedule(doctor);
    setSlotsForDoctor([]);
    setLoadingSlotsForDoctor(true);
    try {
      const resp = await axios.get(
        `http://localhost:8080/api/availability/doctor/${doctor.id}/available`,
        { headers }
      );
      const decrypted =
        resp.data && resp.data.data
          ? await decrypt(resp.data.data, "test")
          : resp.data;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const slots = (
        Array.isArray(decrypted) ? decrypted : decrypted.content || []
      )
        .filter((s) => new Date(s.date) >= today)
        .sort(
          (a, b) =>
            new Date(a.date) - new Date(b.date) ||
            (a.startTime || "").localeCompare(b.startTime || "")
        );
      setSlotsForDoctor(slots);
    } catch (err) {
      console.error("Error loading slots:", err);
      setAlert({
        type: "error",
        message: "Failed to load slots for selected doctor.",
      });
    } finally {
      setLoadingSlotsForDoctor(false);
    }
  };

  const handleRescheduleToSlot = async (slot) => {
    if (!selectedAppointment || !slot) return;
    const newStart = makeDateTime(slot.date, slot.startTime);
    const nowPlus6 = new Date(Date.now() + 6 * 60 * 60 * 1000);
    if (!newStart || newStart < nowPlus6) {
      setAlert({
        type: "warning",
        message: "Reschedule must be at least 6 hours ahead.",
      });
      return;
    }

    setReschedulingSlotId(slot.id);
    try {
      const resp = await axios.put(
        `http://localhost:8080/api/appointment/${selectedAppointment.id}/reschedule/${slot.id}`,
        {},
        { headers }
      );
      let updated;
      if (resp.data && resp.data.data)
        updated = await decrypt(resp.data.data, "test");
      else updated = resp.data;
      setAppointments((prev) =>
        prev.map((a) => (a.id === updated.id ? updated : a))
      );
      setAlert({
        type: "success",
        message: "Appointment rescheduled successfully!",
      });
      setShowRescheduleModal(false);
    } catch (err) {
      console.error("Reschedule error:", err);
      setAlert({
        type: "error",
        message: "Failed to reschedule. Slot may have been taken.",
      });
    } finally {
      setReschedulingSlotId(null);
    }
  };

  const statusFor = (appt) => {
    const apptDateTime = makeDateTime(appt.date, appt.startTime);
    if (!apptDateTime) return "Unknown";
    return apptDateTime < new Date() ? "Past" : "Upcoming";
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-3 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-semibold text-gray-800 mb-6 text-center">
          My Appointments
        </h2>

        {loadingAppointments ? (
          <div className="py-12 flex justify-center">
            <ReactLoading
              type="spinningBubbles"
              color="#2563eb"
              height={60}
              width={60}
            />
          </div>
        ) : appointments.length === 0 ? (
          <div className="py-16 text-center text-gray-600">
            You have no appointments.
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-5">
            {appointments.map((a) => {
              const editable = isEditable(a);
              const apptDt = makeDateTime(a.date, a.startTime);
              return (
                <motion.div
                  key={a.id}
                  className={`bg-white rounded-2xl p-5 shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition border border-gray-100 hover:shadow-md`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-700 font-bold text-lg">
                      {a.doctorName
                        ? a.doctorName.charAt(0).toUpperCase()
                        : "A"}
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 uppercase tracking-wide">
                        Appointment
                      </div>
                      <div className="font-semibold text-gray-800">
                        {a.appointmentCode ?? `#${a.id}`} •{" "}
                        {a.doctorName ?? "Doctor"}
                      </div>
                      <div className="text-sm text-gray-600">
                        {apptDt ? apptDt.toLocaleString() : a.date}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 self-end sm:self-auto">
                    <div className="text-sm text-gray-600 mr-2">
                      {statusFor(a)}
                    </div>
                    <button
                      onClick={() => openReschedule(a)}
                      disabled={!editable}
                      className={`px-3 py-2 rounded-lg border text-sm font-medium cursor-pointer transition ${
                        editable
                          ? "bg-white hover:bg-gray-50 text-gray-700"
                          : "bg-gray-100 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      Reschedule
                    </button>
                    <button
                      onClick={() => handleDelete(a)}
                      disabled={!editable || deleteLoadingId === a.id}
                      className={`px-3 py-2 rounded-lg text-sm font-medium cursor-pointer transition ${
                        !editable
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-red-600 text-white hover:bg-red-700"
                      }`}
                    >
                      {deleteLoadingId === a.id ? (
                        <ReactLoading
                          type="spin"
                          color="#fff"
                          height={14}
                          width={14}
                        />
                      ) : (
                        "Cancel"
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* === Reschedule Modal === */}
        <AnimatePresence>
          {showRescheduleModal && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-2 sm:p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-5 sm:p-6 relative overflow-y-auto max-h-[90vh]"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
              >
                <button
                  className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowRescheduleModal(false)}
                >
                  ✕
                </button>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">
                  Reschedule Appointment
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Choose a doctor and select an available slot. Only slots at
                  least 6 hours from now are allowed.
                </p>

                {loadingDoctors && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-2xl z-10">
                    <ReactLoading
                      type="spin"
                      color="#2563eb"
                      height={40}
                      width={40}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-600 mb-2 font-medium">
                      Select Doctor
                    </div>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {doctors.map((d) => (
                        <div
                          key={d.id}
                          onClick={() => onSelectDoctorForReschedule(d)}
                          className={`p-2 rounded-md border cursor-pointer transition ${
                            selectedDoctorForReschedule?.id === d.id
                              ? "bg-blue-50 border-blue-400"
                              : "bg-white hover:bg-gray-50"
                          }`}
                        >
                          <div className="font-medium text-gray-800">
                            {d.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {d.speciality ?? d.specialization ?? "General"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-gray-600 mb-2 font-medium">
                      Available Slots
                    </div>
                    {loadingSlotsForDoctor ? (
                      <div className="py-6 flex justify-center">
                        <ReactLoading
                          type="spin"
                          color="#2563eb"
                          height={30}
                          width={30}
                        />
                      </div>
                    ) : !selectedDoctorForReschedule ? (
                      <div className="text-sm text-gray-500">
                        Choose a doctor to view slots
                      </div>
                    ) : slotsForDoctor.length === 0 ? (
                      <div className="text-sm text-gray-500">
                        No available slots for this doctor.
                      </div>
                    ) : (
                      <div className="grid gap-2 max-h-56 overflow-y-auto pr-1">
                        {slotsForDoctor.map((slot) => {
                          const slotDateTime = makeDateTime(
                            slot.date,
                            slot.startTime
                          );
                          const disabled =
                            slot.booked ||
                            (slotDateTime &&
                              slotDateTime <
                                new Date(Date.now() + 6 * 60 * 60 * 1000));
                          return (
                            <div
                              key={slot.id}
                              className={`flex items-center justify-between p-2 border rounded transition ${
                                disabled
                                  ? "opacity-60 bg-gray-50"
                                  : "hover:bg-blue-50 cursor-pointer"
                              }`}
                            >
                              <div>
                                <div className="font-medium text-sm text-gray-800">
                                  {new Date(slot.date).toLocaleDateString()}
                                </div>
                                <div className="text-xs text-gray-600">
                                  {slot.startTime} - {slot.endTime}
                                </div>
                              </div>
                              <button
                                disabled={
                                  disabled || reschedulingSlotId === slot.id
                                }
                                onClick={() => handleRescheduleToSlot(slot)}
                                className={`px-3 py-1 rounded text-sm cursor-pointer ${
                                  disabled
                                    ? "bg-gray-200 text-gray-400"
                                    : "bg-blue-600 text-white hover:bg-blue-700"
                                }`}
                              >
                                {reschedulingSlotId === slot.id ? (
                                  <ReactLoading
                                    type="spin"
                                    color="#fff"
                                    height={14}
                                    width={14}
                                  />
                                ) : (
                                  "Select"
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Reusable Alert Box */}
      <AlertBox
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: "", message: "" })}
      />
    </div>
  );
};

export default PatientAppointments;