
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiRequest from "../services/api";
import "./PatientProfile.css";

function PatientProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    date_of_birth: "",
    gender: "",
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token =
          localStorage.getItem("access_token") ||
          sessionStorage.getItem("access_token");

        if (!token) {
          navigate("/");
          return;
        }

        const data = await apiRequest("/patients/me", {
          method: "GET",
        });

        setProfile(data);

        setFormData({
          full_name: data.full_name || "",
          phone: data.phone || "",
          date_of_birth: data.date_of_birth || "",
          gender: data.gender || "",
        });
      } catch (err) {
        setError(err.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = () => {
    setError("");
    setSuccess("");
    setEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      full_name: profile.full_name || "",
      phone: profile.phone || "",
      date_of_birth: profile.date_of_birth || "",
      gender: profile.gender || "",
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const updatedData = await apiRequest("/patients/me", {
        method: "PUT",
        body: JSON.stringify({
          full_name: formData.full_name.trim(),
          phone: formData.phone.trim() || null,
          date_of_birth: formData.date_of_birth || null,
          gender: formData.gender || null,
        }),
      });

      setProfile(updatedData);

      setFormData({
        full_name: updatedData.full_name || "",
        phone: updatedData.phone || "",
        date_of_birth: updatedData.date_of_birth || "",
        gender: updatedData.gender || "",
      });

      const storage = localStorage.getItem("patient")
        ? localStorage
        : sessionStorage;

      const savedPatient = JSON.parse(
        storage.getItem("patient") || "{}"
      );

      storage.setItem(
        "patient",
        JSON.stringify({
          ...savedPatient,
          ...updatedData,
        })
      );

      setEditing(false);
      setSuccess("Your profile has been updated successfully!");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-loading">Loading your profile...</div>;
  }

  if (!profile) {
    return (
      <div className="profile-page">
        <p className="profile-error">
          {error || "Unable to load your profile."}
        </p>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <p className="profile-label">MEDICARE AI</p>
          <h1>My Profile</h1>
          <p>View and manage your personal information.</p>
        </div>

        <button
          className="profile-back-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Dashboard
        </button>
      </div>

      <div className="profile-card">
        <div className="profile-card-header">
          <div className="profile-avatar-large">
            {profile.full_name?.charAt(0)?.toUpperCase() || "P"}
          </div>

          <div>
            <h2>{profile.full_name}</h2>
            <p>Patient Account</p>
          </div>

          {!editing && (
            <button
              className="profile-edit-button"
              onClick={handleEdit}
            >
              ✎ Edit Profile
            </button>
          )}
        </div>

        {success && (
          <div className="profile-success">{success}</div>
        )}

        {error && (
          <div className="profile-error">{error}</div>
        )}

        <form onSubmit={handleSave}>
          <div className="profile-section-title">
            Personal Information
          </div>

          <div className="profile-form-grid">
            <div className="profile-field">
              <label>Patient ID</label>
              <input value={profile.patient_id ?? ""} disabled />
            </div>

            <div className="profile-field">
              <label>Email Address</label>
              <input value={profile.email || ""} disabled />
            </div>

            <div className="profile-field">
              <label>Full Name</label>
              <input
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                disabled={!editing}
                required
                minLength={2}
                maxLength={100}
              />
            </div>

            <div className="profile-field">
              <label>Phone Number</label>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!editing}
                maxLength={15}
                placeholder="Enter phone number"
              />
            </div>

            <div className="profile-field">
              <label>Date of Birth</label>
              <input
                type="date"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>

            <div className="profile-field">
              <label>Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                disabled={!editing}
              >
                <option value="">Select Gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {editing && (
            <div className="profile-actions">
              <button
                type="button"
                className="profile-cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="profile-save-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </div>

      <p className="profile-footer">
        © 2026 MediCare AI. Your Health, Our Priority.
      </p>
    </div>
  );
}

export default PatientProfile;
