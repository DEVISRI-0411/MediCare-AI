
import { useEffect, useState } from "react";
import apiRequest from "../services/api";
import "./MedicalHistory.css";

function MedicalHistory() {
  const emptyForm = {
    condition_name: "",
    diagnosis_date: "",
    treatment: "",
    allergies: "",
    notes: "",
  };

  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/medical-history/");
      setRecords(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const payload = {
      condition_name: form.condition_name || null,
      diagnosis_date: form.diagnosis_date || null,
      treatment: form.treatment || null,
      allergies: form.allergies || null,
      notes: form.notes || null,
    };

    try {
      if (editingId) {
        await apiRequest(`/medical-history/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setMessage("Medical history updated successfully!");
      } else {
        await apiRequest("/medical-history/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setMessage("Medical history added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      await fetchHistory();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.history_id);
    setForm({
      condition_name: record.condition_name || "",
      diagnosis_date: record.diagnosis_date || "",
      treatment: record.treatment || "",
      allergies: record.allergies || "",
      notes: record.notes || "",
    });

    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (historyId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this medical history record?"
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/medical-history/${historyId}`, {
        method: "DELETE",
      });

      setMessage("Medical history deleted successfully!");
      if (editingId === historyId) {
        setEditingId(null);
        setForm(emptyForm);
      }
      await fetchHistory();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setError("");
  };

  return (
    <div className="medical-history-page">
      <div className="history-header">
        <div>
          <h1>Medical History</h1>
          <p>Manage your medical conditions, treatments and allergies.</p>
        </div>

        <div className="history-count">
          <span>{records.length}</span>
          <small>Total Records</small>
        </div>
      </div>

      {message && <div className="history-success">{message}</div>}
      {error && <div className="history-error">{error}</div>}

      <div className="history-form-card">
        <h2>{editingId ? "Update Medical History" : "Add Medical History"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="history-form-grid">
            <div className="history-field">
              <label>Condition Name</label>
              <input
                type="text"
                name="condition_name"
                placeholder="e.g. Diabetes, Asthma"
                maxLength={150}
                value={form.condition_name}
                onChange={handleChange}
              />
            </div>

            <div className="history-field">
              <label>Diagnosis Date</label>
              <input
                type="date"
                name="diagnosis_date"
                value={form.diagnosis_date}
                onChange={handleChange}
              />
            </div>

            <div className="history-field full-width">
              <label>Treatment</label>
              <textarea
                name="treatment"
                placeholder="Enter treatment details"
                value={form.treatment}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="history-field full-width">
              <label>Allergies</label>
              <textarea
                name="allergies"
                placeholder="Enter known allergies or write None"
                value={form.allergies}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="history-field full-width">
              <label>Additional Notes</label>
              <textarea
                name="notes"
                placeholder="Enter any additional medical information"
                value={form.notes}
                onChange={handleChange}
                rows="3"
              />
            </div>
          </div>

          <div className="history-form-actions">
            <button type="submit" className="history-submit-btn">
              {editingId ? "Update Record" : "Save Medical History"}
            </button>

            {editingId && (
              <button
                type="button"
                className="history-cancel-btn"
                onClick={handleCancel}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="history-records-section">
        <h2>Saved Medical Records</h2>

        {loading ? (
          <p className="history-empty">Loading medical history...</p>
        ) : records.length === 0 ? (
          <div className="history-empty">
            No medical history records found. Add your first record above.
          </div>
        ) : (
          <div className="history-records-grid">
            {records.map((record) => (
              <div className="history-record-card" key={record.history_id}>
                <div className="record-card-header">
                  <h3>{record.condition_name || "Medical Record"}</h3>
                  <span>#{record.history_id}</span>
                </div>

                <p>
                  <strong>Diagnosis Date:</strong>{" "}
                  {record.diagnosis_date || "Not specified"}
                </p>

                <p>
                  <strong>Treatment:</strong>{" "}
                  {record.treatment || "Not specified"}
                </p>

                <p>
                  <strong>Allergies:</strong>{" "}
                  {record.allergies || "Not specified"}
                </p>

                <p>
                  <strong>Notes:</strong>{" "}
                  {record.notes || "No additional notes"}
                </p>

                <div className="record-card-actions">
                  <button
                    className="history-edit-btn"
                    onClick={() => handleEdit(record)}
                  >
                    Edit
                  </button>

                  <button
                    className="history-delete-btn"
                    onClick={() => handleDelete(record.history_id)}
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

export default MedicalHistory;
