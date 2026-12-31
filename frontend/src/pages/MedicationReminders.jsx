
import { useEffect, useState } from "react";
import apiRequest from "../services/api";
import "./MedicationReminders.css";

const emptyForm = {
  medication_name: "",
  dosage: "",
  reminder_time: "",
  start_date: "",
  end_date: "",
  instructions: "",
};

function MedicationReminders() {
  const [reminders, setReminders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchReminders = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/medication-reminders/");
      setReminders(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (
      form.end_date &&
      form.end_date < form.start_date
    ) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    const payload = {
      medication_name: form.medication_name.trim(),
      dosage: form.dosage.trim(),
      reminder_time: form.reminder_time,
      start_date: form.start_date,
      end_date: form.end_date || null,
      instructions: form.instructions.trim() || null,
    };

    try {
      if (editingId) {
        await apiRequest(`/medication-reminders/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setMessage("Medication reminder updated successfully!");
      } else {
        await apiRequest("/medication-reminders/", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setMessage("Medication reminder added successfully!");
      }

      resetForm();
      await fetchReminders();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (reminder) => {
    setEditingId(reminder.reminder_id);

    setForm({
      medication_name: reminder.medication_name || "",
      dosage: reminder.dosage || "",
      reminder_time: reminder.reminder_time
        ? reminder.reminder_time.slice(0, 5)
        : "",
      start_date: reminder.start_date || "",
      end_date: reminder.end_date || "",
      instructions: reminder.instructions || "",
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (reminderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this medication reminder?"
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/medication-reminders/${reminderId}`, {
        method: "DELETE",
      });

      setMessage("Medication reminder deleted successfully!");
      setError("");
      await fetchReminders();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggle = async (reminder) => {
    const currentlyActive =
      reminder.is_active == null
        ? true
        : Number(reminder.is_active) === 1;

    try {
      await apiRequest(
        `/medication-reminders/${reminder.reminder_id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            is_active: !currentlyActive,
          }),
        }
      );

      setMessage(
        `Reminder ${currentlyActive ? "deactivated" : "activated"} successfully!`
      );
      setError("");
      await fetchReminders();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatTime = (timeValue) => {
    if (!timeValue) return "Not set";

    const [hours, minutes] = timeValue.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isActive = (reminder) => {
    return reminder.is_active == null
      ? true
      : Number(reminder.is_active) === 1;
  };

  return (
    <div className="medication-page">
      <div className="medication-header">
        <div>
          <h1>Medication Reminders</h1>
          <p>Manage your medicines and daily medication schedule.</p>
        </div>
      </div>

      {message && (
        <div className="medication-success">
          {message}
        </div>
      )}

      {error && (
        <div className="medication-error">
          {error}
        </div>
      )}

      <div className="medication-form-card">
        <h2>
          {editingId ? "Update Medication" : "Add New Medication"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="medication-form-grid">
            <div className="medication-field">
              <label>Medication Name *</label>
              <input
                type="text"
                name="medication_name"
                value={form.medication_name}
                onChange={handleChange}
                placeholder="e.g. Paracetamol"
                maxLength="150"
                required
              />
            </div>

            <div className="medication-field">
              <label>Dosage *</label>
              <input
                type="text"
                name="dosage"
                value={form.dosage}
                onChange={handleChange}
                placeholder="e.g. 500 mg"
                maxLength="100"
                required
              />
            </div>

            <div className="medication-field">
              <label>Reminder Time *</label>
              <input
                type="time"
                name="reminder_time"
                value={form.reminder_time}
                onChange={handleChange}
                required
              />
            </div>

            <div className="medication-field">
              <label>Start Date *</label>
              <input
                type="date"
                name="start_date"
                value={form.start_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="medication-field">
              <label>End Date</label>
              <input
                type="date"
                name="end_date"
                value={form.end_date}
                min={form.start_date || undefined}
                onChange={handleChange}
              />
            </div>

            <div className="medication-field medication-instructions">
              <label>Instructions</label>
              <textarea
                name="instructions"
                value={form.instructions}
                onChange={handleChange}
                placeholder="e.g. Take after food"
                rows="3"
              />
            </div>
          </div>

          <div className="medication-form-actions">
            <button type="submit" className="medication-submit-btn">
              {editingId ? "Update Reminder" : "Add Reminder"}
            </button>

            {editingId && (
              <button
                type="button"
                className="medication-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="medication-list-section">
        <div className="medication-list-header">
          <h2>Your Medication Schedule</h2>
          <span>{reminders.length} reminders</span>
        </div>

        {loading ? (
          <p className="medication-empty">Loading reminders...</p>
        ) : reminders.length === 0 ? (
          <div className="medication-empty">
            <h3>No medication reminders yet</h3>
            <p>Add your first medication using the form above.</p>
          </div>
        ) : (
          <div className="medication-grid">
            {reminders.map((reminder) => (
              <div
                className="medication-card"
                key={reminder.reminder_id}
              >
                <div className="medication-card-top">
                  <div>
                    <h3>{reminder.medication_name}</h3>
                    <p className="medication-dosage">
                      {reminder.dosage}
                    </p>
                  </div>

                  <span
                    className={
                      isActive(reminder)
                        ? "medication-status active"
                        : "medication-status inactive"
                    }
                  >
                    {isActive(reminder) ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="medication-details">
                  <p>
                    <strong>Reminder Time:</strong>{" "}
                    {formatTime(reminder.reminder_time)}
                  </p>

                  <p>
                    <strong>Start Date:</strong>{" "}
                    {reminder.start_date || "Not set"}
                  </p>

                  <p>
                    <strong>End Date:</strong>{" "}
                    {reminder.end_date || "Not specified"}
                  </p>

                  <p>
                    <strong>Instructions:</strong>{" "}
                    {reminder.instructions || "No instructions"}
                  </p>
                </div>

                <div className="medication-card-actions">
                  <button
                    type="button"
                    className="medication-edit-btn"
                    onClick={() => handleEdit(reminder)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="medication-toggle-btn"
                    onClick={() => handleToggle(reminder)}
                  >
                    {isActive(reminder) ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    type="button"
                    className="medication-delete-btn"
                    onClick={() => handleDelete(reminder.reminder_id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MedicationReminders;
