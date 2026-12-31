
import { useEffect, useState } from "react";
import apiRequest from "../services/api";
import "./Appointments.css";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    doctor_name: "",
    appointment_date: "",
    appointment_time: "",
    reason: "",
  });

  // Load appointments
  const loadAppointments = async () => {
    try {
      setLoading(true);

      const data = await apiRequest("/appointments/");

      setAppointments(data);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      doctor_name: "",
      appointment_date: "",
      appointment_time: "",
      reason: "",
    });

    setEditingId(null);
  };

  // Book or update appointment
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setSubmitting(true);

      const appointmentData = {
        doctor_name: formData.doctor_name.trim(),
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time,
        reason: formData.reason.trim() || null,
      };

      if (editingId !== null) {
        // Update existing appointment
        await apiRequest(`/appointments/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(appointmentData),
        });

        setSuccess("Appointment updated successfully!");
      } else {
        // Create new appointment
        await apiRequest("/appointments/", {
          method: "POST",
          body: JSON.stringify(appointmentData),
        });

        setSuccess("Appointment booked successfully!");
      }

      resetForm();
      await loadAppointments();

    } catch (err) {
      setError(
        err.message || "Unable to save appointment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Select appointment for editing
  const handleEdit = (appointment) => {
    setEditingId(appointment.appointment_id);

    setFormData({
      doctor_name: appointment.doctor_name,
      appointment_date: appointment.appointment_date,
      appointment_time: appointment.appointment_time.slice(0, 5),
      reason: appointment.reason || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel appointment
  const handleCancel = async (appointmentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await apiRequest(`/appointments/${appointmentId}`, {
        method: "DELETE",
      });

      if (editingId === appointmentId) {
        resetForm();
      }

      setSuccess("Appointment cancelled successfully!");

      await loadAppointments();

    } catch (err) {
      setError(
        err.message || "Unable to cancel appointment."
      );
    }
  };

  const today = getTodayDate();

  const upcomingAppointments = appointments.filter(
    (item) =>
      item.appointment_date >= today &&
      item.status !== "Cancelled"
  );

  const pastAppointments = appointments.filter(
    (item) =>
      item.appointment_date < today ||
      item.status === "Cancelled"
  );

  return (
    <div className="appointments-page">

      {/* Page Header */}
      <div className="appointments-header">
        <div>
          <p className="appointments-label">
            HEALTHCARE MANAGEMENT
          </p>

          <h1>My Appointments</h1>

          <p>
            Manage and keep track of your doctor appointments.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={loadAppointments}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Appointment Statistics */}
      <div className="appointment-stats">

        <div className="appointment-stat-card">
          <span>Total Appointments</span>
          <h2>{appointments.length}</h2>
        </div>

        <div className="appointment-stat-card">
          <span>Upcoming</span>
          <h2>{upcomingAppointments.length}</h2>
        </div>

        <div className="appointment-stat-card">
          <span>Past / Cancelled</span>
          <h2>{pastAppointments.length}</h2>
        </div>

      </div>

      {/* Success and Error Messages */}
      {error && (
        <p className="appointment-error">{error}</p>
      )}

      {success && (
        <p className="appointment-success">{success}</p>
      )}

      {/* Book / Edit Appointment Form */}
      <section className="appointment-section">

        <div className="booking-heading">
          <div>
            <h2>
              {editingId !== null
                ? "Edit Appointment"
                : "Book a New Appointment"}
            </h2>

            <p>
              {editingId !== null
                ? "Update your appointment details."
                : "Enter your details to schedule an appointment."}
            </p>
          </div>
        </div>

        <form
          className="appointment-form"
          onSubmit={handleSubmit}
        >

          {/* Doctor Name */}
          <div className="appointment-form-group">
            <label htmlFor="doctor_name">
              Doctor Name
            </label>

            <input
              id="doctor_name"
              type="text"
              name="doctor_name"
              placeholder="Enter doctor's name"
              value={formData.doctor_name}
              onChange={handleChange}
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          {/* Date and Time */}
          <div className="appointment-form-row">

            <div className="appointment-form-group">
              <label htmlFor="appointment_date">
                Appointment Date
              </label>

              <input
                id="appointment_date"
                type="date"
                name="appointment_date"
                min={today}
                value={formData.appointment_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="appointment-form-group">
              <label htmlFor="appointment_time">
                Appointment Time
              </label>

              <input
                id="appointment_time"
                type="time"
                name="appointment_time"
                value={formData.appointment_time}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          {/* Reason */}
          <div className="appointment-form-group">
            <label htmlFor="reason">
              Reason for Appointment
            </label>

            <textarea
              id="reason"
              name="reason"
              placeholder="Briefly describe the reason for your visit"
              value={formData.reason}
              onChange={handleChange}
              maxLength={255}
              rows={3}
            />
          </div>

          {/* Form Buttons */}
          <div className="appointment-form-actions">

            <button
              type="submit"
              className="book-appointment-button"
              disabled={submitting}
            >
              {submitting
                ? "Please wait..."
                : editingId !== null
                  ? "Save Changes"
                  : "+ Book Appointment"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="cancel-edit-button"
                onClick={() => {
                  resetForm();
                  setError("");
                  setSuccess("");
                }}
              >
                Cancel Editing
              </button>
            )}

          </div>

        </form>
      </section>

      {/* Appointment Lists */}
      {loading ? (
        <p className="appointment-message">
          Loading appointments...
        </p>
      ) : (
        <>

          {/* Upcoming Appointments */}
          <section className="appointment-section">

            <h2>Upcoming Appointments</h2>

            {upcomingAppointments.length === 0 ? (
              <p className="appointment-message">
                No upcoming appointments.
              </p>
            ) : (
              upcomingAppointments.map((item) => (

                <div
                  className="appointment-card"
                  key={item.appointment_id}
                >

                  <div className="appointment-card-info">

                    <h3>{item.doctor_name}</h3>

                    <p>
                      {item.reason || "No reason provided"}
                    </p>

                    <p>
                      📅 {item.appointment_date}
                      &nbsp; | &nbsp;
                      🕒 {item.appointment_time}
                    </p>

                    <span className="appointment-status scheduled">
                      {item.status}
                    </span>

                  </div>

                  <div className="appointment-actions">

                    <button
                      className="edit-button"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      className="cancel-button"
                      onClick={() =>
                        handleCancel(item.appointment_id)
                      }
                    >
                      Cancel
                    </button>

                  </div>

                </div>

              ))
            )}

          </section>

          {/* Past and Cancelled Appointments */}
          <section className="appointment-section">

            <h2>Past & Cancelled Appointments</h2>

            {pastAppointments.length === 0 ? (
              <p className="appointment-message">
                No past or cancelled appointments.
              </p>
            ) : (
              pastAppointments.map((item) => (

                <div
                  className="appointment-card past-card"
                  key={item.appointment_id}
                >

                  <div className="appointment-card-info">

                    <h3>{item.doctor_name}</h3>

                    <p>
                      {item.reason || "No reason provided"}
                    </p>

                    <p>
                      📅 {item.appointment_date}
                      &nbsp; | &nbsp;
                      🕒 {item.appointment_time}
                    </p>

                    <span className="appointment-status cancelled">
                      {item.status}
                    </span>

                  </div>

                </div>

              ))
            )}

          </section>

        </>
      )}

    </div>
  );
}

export default Appointments;
