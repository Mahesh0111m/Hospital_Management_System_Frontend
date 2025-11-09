import React, { useEffect, useState } from "react";
import axios from "axios";
import { encrypt, decrypt } from "../../cryptography/EncryptAndDecrypt";
import useAuth from "../../store/hooks/useAuth";
import { motion, AnimatePresence } from "framer-motion";
import ReactLoading from "react-loading";

const BookAppointment = () => {
  const { id } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingSlotId, setBookingSlotId] = useState(null); // ✅ only one slot loader
  const [error, setError] = useState(null);
  const [showSlotsModal, setShowSlotsModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Pagination
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(12);
  const [totalPages, setTotalPages] = useState(1);

  const token = sessionStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // ✅ Fetch paginated doctors
  const fetchDoctors = async (p = page, s = size) => {
    setLoadingDoctors(true);
    setError(null);
    try {
      const resp = await axios.get(
        `http://localhost:8080/api/doctor?page=${p}&size=${s}`,
        { headers }
      );
      const decrypted = await decrypt(resp.data.data, "test");
      setDoctors(decrypted.content || []);
      setPage(decrypted.pageNumber ?? p);
      setSize(decrypted.pageSize ?? s);
      setTotalPages(decrypted.totalPages ?? 1);
    } catch (err) {
      console.error("Error fetching doctors:", err);
      setError("Failed to load doctors.");
    } finally {
      setLoadingDoctors(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  // ✅ Fetch slots and open modal
  const fetchSlots = async (doctor) => {
    setSelectedDoctor(doctor);
    setAvailableSlots([]);
    setLoadingSlots(true);
    setError(null);
    setShowSlotsModal(true);

    try {
      const resp = await axios.get(
        `http://localhost:8080/api/availability/doctor/${doctor.id}/available`,
        { headers }
      );
      const decrypted = await decrypt(resp.data.data, "test");
      // after setAvailableSlots(...)
      setAvailableSlots(Array.isArray(decrypted) ? decrypted : []);
      console.log(
        "Fetched slots sample:",
        (Array.isArray(decrypted) ? decrypted : []).slice(0, 5)
      );
    } catch (err) {
      console.error("Error fetching available slots:", err);
      setError("Failed to load available slots.");
    } finally {
      setLoadingSlots(false);
    }
  };

  // Open confirmation modal (no change except defensive set)
  const confirmBooking = (slot) => {
    setSelectedSlot(slot);
    setShowConfirmModal(true);
    console.log("Confirming slot:", slot);
  };

  // ✅ Handle booking (robust, validates slot id, shows server message, decrypts if needed)
  const handleBookAppointment = async () => {
    if (!id || !selectedDoctor || !selectedSlot) {
      setError(
        "Missing patient/doctor/slot. Please select a slot and try again."
      );
      return;
    }

    // normalize slot id from common property names
    const rawId =
      selectedSlot.id ??
      selectedSlot.availabilityId ??
      selectedSlot.slotId ??
      selectedSlot.availability_id ??
      selectedSlot.availabilityIdLong; // fallback names if any

    const slotId = Number(rawId);

    console.log(
      "Booking attempt, normalized slotId:",
      slotId,
      "selectedSlot:",
      selectedSlot
    );

    if (!slotId || isNaN(slotId) || slotId <= 0) {
      setError("Invalid slot selected. Please refresh and try again.");
      setShowConfirmModal(false);
      return;
    }

    setBookingSlotId(slotId);
    setShowConfirmModal(false);
    setError(null);

    try {
      const salt = "test";
      const payload = await encrypt(
        {
          patientId: id,
          doctorId: selectedDoctor.id,
          availabilityId: slotId,
        },
        salt
      );
      const body = { key: salt, data: payload };

      // send body for consistency (controller uses path vars but if you rely on encrypted body server-side later keep this)
      const url = `http://localhost:8080/api/appointment/book/${id}/${selectedDoctor.id}/${slotId}`;

      console.log("POST", url, "body preview:", {
        key: body.key,
        dataPreview: body.data?.slice?.(0, 20),
      });

      const resp = await axios.post(url, body, { headers });

      // If backend returns encrypted payload in resp.data.data, try to decrypt; otherwise accept resp.data
      let respBody = resp.data;
      if (respBody && respBody.data) {
        try {
          const decryptedResp = await decrypt(respBody.data, salt);
          respBody = decryptedResp;
        } catch (e) {
          console.warn(
            "Failed to decrypt response, falling back to resp.data:",
            e
          );
        }
      }

      // Booking success — update UI
      setAvailableSlots((prev) =>
        prev.map((slot) =>
          // match by numbers (normalize types)
          Number(slot.id ?? slot.availabilityId ?? slot.slotId) === slotId
            ? { ...slot, booked: true, justBooked: true }
            : slot
        )
      );
      setShowSuccessModal(true);
      setError(null);
      console.log("Booking result:", respBody);
    } catch (err) {
      console.error("Booking error:", err);

      // Try to get meaningful server message:
      const serverMsg =
        err?.response?.data?.error || // common plain API error
        (err?.response?.data?.message && err.response.data.message) || // alternative
        null;

      // If server returned encrypted error in err.response.data.data, try decrypt:
      let decryptedServerMsg = null;
      try {
        if (err?.response?.data?.data) {
          const maybe = await decrypt(err.response.data.data, "test");
          // maybe is object or string; prefer string messages
          if (typeof maybe === "string") decryptedServerMsg = maybe;
          else if (maybe?.error) decryptedServerMsg = maybe.error;
          else if (maybe?.message) decryptedServerMsg = maybe.message;
          else decryptedServerMsg = JSON.stringify(maybe);
        }
      } catch (e) {
        // ignore decrypt failure
        console.warn("Failed to decrypt error payload:", e);
      }

      const finalMsg =
        decryptedServerMsg || serverMsg || "Failed to book appointment.";
      setError(finalMsg);
    } finally {
      setBookingSlotId(null);
    }
  };

  const getSpeciality = (doc) =>
    doc.speciality ?? doc.specialization ?? doc.specialityName ?? "General";

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6 flex flex-col items-center">
      <div className="max-w-5xl w-full">
        <h2 className="text-3xl font-semibold text-gray-800 mb-6 text-center">
          Book an Appointment
        </h2>

        {/* Error */}
        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 p-3 rounded text-center">
            {error}
          </div>
        )}

        {/* Loader while fetching doctors */}
        {loadingDoctors ? (
          <div className="flex justify-center items-center py-20">
            <ReactLoading
              type="spinningBubbles"
              color="#2563eb"
              height={60}
              width={60}
            />
          </div>
        ) : doctors.length === 0 ? (
          <div className="text-center py-10 text-gray-600">
            No doctors found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doc) => (
              <motion.div
                key={doc.id}
                whileHover={{ scale: 1.02 }}
                className={`border rounded-2xl shadow-sm bg-white p-5 cursor-pointer transition ${
                  selectedDoctor?.id === doc.id ? "ring-2 ring-blue-400" : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xl font-bold">
                    {(doc.name || "D").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-gray-800">
                      Dr. {doc.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      {getSpeciality(doc)}
                    </div>
                    {/* <div className="text-xs text-gray-500 mt-1">
                      ID: {doc.roleId ?? `#${doc.id}`}
                    </div> */}
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => fetchSlots(doc)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition cursor-pointer"
                  >
                    View Slots
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loadingDoctors && doctors.length > 0 && (
          <div className="flex items-center justify-between mt-6">
            <div className="text-sm text-gray-700">
              Page {page + 1} of {totalPages}
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 0}
                onClick={() => fetchDoctors(Math.max(0, page - 1), size)}
                className={`px-3 py-1 rounded ${
                  page <= 0
                    ? "bg-gray-200 cursor-not-allowed"
                    : "bg-white border hover:bg-gray-100"
                }`}
              >
                Prev
              </button>
              <button
                disabled={page + 1 >= totalPages}
                onClick={() => fetchDoctors(page + 1, size)}
                className={`px-3 py-1 rounded ${
                  page + 1 >= totalPages
                    ? "bg-gray-200 cursor-not-allowed"
                    : "bg-white border hover:bg-gray-100"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Slots Modal */}
        <AnimatePresence>
          {showSlotsModal && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white rounded-2xl shadow-lg w-full max-w-lg p-6 relative"
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <button
                  className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
                  onClick={() => setShowSlotsModal(false)}
                >
                  ✕
                </button>
                <h3 className="text-2xl font-semibold text-gray-800 mb-4">
                  Available Slots — Dr. {selectedDoctor?.name}
                </h3>

                {loadingSlots ? (
                  <div className="flex justify-center items-center py-8">
                    <ReactLoading
                      type="spin"
                      color="#2563eb"
                      height={50}
                      width={50}
                    />
                  </div>
                ) : availableSlots.length === 0 ? (
                  <div className="text-center py-4 text-gray-600">
                    No available slots found.
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4 max-h-80 overflow-y-auto">
                    {availableSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className={`border rounded-xl p-4 text-sm shadow-sm relative transition ${
                          slot.booked
                            ? "bg-yellow-100 opacity-60 cursor-not-allowed"
                            : "bg-blue-50 hover:bg-blue-100"
                        }`}
                      >
                        <div className="font-medium text-gray-800">
                          {new Date(slot.date).toLocaleDateString()}
                        </div>
                        <div className="text-gray-600">
                          {slot.startTime} - {slot.endTime}
                        </div>

                        <div className="mt-3">
                          {slot.booked ? (
                            <button
                              disabled
                              className="w-full px-3 py-2 bg-yellow-500 text-white rounded-lg"
                            >
                              Booked
                            </button>
                          ) : (
                            <button
                              onClick={() => confirmBooking(slot)}
                              disabled={bookingSlotId === slot.id}
                              className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60 flex justify-center items-center"
                            >
                              {bookingSlotId === slot.id ? (
                                <ReactLoading
                                  type="spin"
                                  color="#fff"
                                  height={20}
                                  width={20}
                                />
                              ) : (
                                "Book"
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Confirm Modal */}
        <AnimatePresence>
          {showConfirmModal && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="bg-white p-6 rounded-xl shadow-lg w-80 text-center">
                <h3 className="text-lg font-semibold mb-3">
                  Confirm Appointment
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Book appointment with Dr. {selectedDoctor?.name} on{" "}
                  <b>
                    {new Date(selectedSlot?.date).toLocaleDateString()} (
                    {selectedSlot?.startTime} - {selectedSlot?.endTime})
                  </b>
                  ?
                </p>
                <div className="flex justify-around">
                  <button
                    onClick={() => setShowConfirmModal(false)}
                    className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBookAppointment}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success Modal */}
        <AnimatePresence>
          {showSuccessModal && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="bg-white p-6 rounded-xl shadow-lg w-80 text-center">
                <h3 className="text-lg font-semibold text-green-600 mb-3">
                  Appointment Confirmed!
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Your appointment with Dr. {selectedDoctor?.name} has been
                  successfully booked.
                </p>
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
                >
                  OK
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default BookAppointment;