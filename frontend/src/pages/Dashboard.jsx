import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const token =
          localStorage.getItem("access_token") ||
          sessionStorage.getItem("access_token");

        const savedPatient =
          localStorage.getItem("patient") ||
          sessionStorage.getItem("patient");

        if (!token) {
          navigate("/");
          return;
        }

        if (savedPatient) {
          setPatient(JSON.parse(savedPatient));
        }

        const response = await fetch(
          "http://127.0.0.1:8000/dashboard/summary",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || "Unable to load dashboard."
          );
        }

        setSummary(data.dashboard);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("patient");

    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("patient");

    navigate("/");
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading your dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <h2>Unable to load dashboard</h2>
        <p>{error}</p>
        <button onClick={handleLogout}>
          Return to Login
        </button>
      </div>
    );
  }

  const dashboardCards = [
    {
      title: "Total Appointments",
      value: summary?.total_appointments ?? 0,
      icon: "📅",
    },
    {
      title: "Upcoming Appointments",
      value: summary?.upcoming_appointments ?? 0,
      icon: "🩺",
    },
    {
      title: "Medical Reports",
      value: summary?.total_medical_reports ?? 0,
      icon: "📄",
    },
    {
      title: "Processed Reports",
      value: summary?.processed_medical_reports ?? 0,
      icon: "✅",
    },
    {
      title: "Medical History Records",
      value: summary?.total_medical_history_records ?? 0,
      icon: "📋",
    },
    {
      title: "Active Medication Reminders",
      value: summary?.active_medication_reminders ?? 0,
      icon: "💊",
    },
  ];

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">

        <div className="dashboard-logo">
          <span>✚</span>
          <div>
            <h2>MediCare AI</h2>
            <p>Your Health, Our Priority</p>
          </div>
        </div>

        <nav className="dashboard-nav">
          <p className="nav-heading">MAIN MENU</p>

          <div
            className="nav-item active"
            onClick={() => navigate("/dashboard")}
          >
            🏠 Dashboard
          </div>

          <div
            className="nav-item"
            onClick={() => navigate("/appointments")}
          >
            📅 Appointments
          </div>

          <div
            className="nav-item"
            onClick={() => navigate("/medical-reports")}
          >
            📄 Medical Reports
          </div>

          <div
            className="nav-item"
            onClick={() => navigate("/medical-history")}
          >
            📋 Medical History
          </div>

          <div
            className="nav-item"
            onClick={() => navigate("/medication-reminders")}
          >
            💊 Reminders
          </div>

          <div
            className="nav-item"
            onClick={() => navigate("/ai-health-assistant")}
          >
            🤖 AI Assistant
          </div>

          <div
            className="nav-item"
            onClick={() => navigate("/notifications")}
          >
            🔔 Notifications
          </div>

          <div
            className="nav-item"
            onClick={() => navigate("/profile")}
          >
            👤 My Profile
          </div>
        </nav>

        <button
          className="dashboard-logout"
          onClick={handleLogout}
        >
          ↪ Sign Out
        </button>

      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <p className="dashboard-label">
              PATIENT PORTAL
            </p>
            <h2>Dashboard</h2>
          </div>

          <div className="dashboard-profile">
            <div className="profile-avatar">
              {patient?.full_name?.charAt(0)?.toUpperCase() || "P"}
            </div>

            <div>
              <strong>
                {patient?.full_name || "Patient"}
              </strong>
              <p>Patient Account</p>
            </div>
          </div>
        </header>

        <section className="dashboard-welcome">
          <div>
            <p>YOUR HEALTH OVERVIEW</p>

            <h1>
              Welcome back, {patient?.full_name || "Patient"}!
            </h1>

            <span>
              Here's an overview of your healthcare information.
            </span>
          </div>

          <div className="welcome-icon">✚</div>
        </section>

        <section className="dashboard-overview">
          <div className="section-heading">
            <div>
              <h2>Health Overview</h2>
              <p>Your healthcare activity at a glance</p>
            </div>
          </div>

          <div className="dashboard-cards">
            {dashboardCards.map((card) => (
              <div
                className="dashboard-card"
                key={card.title}
              >
                <div className="card-icon">
                  {card.icon}
                </div>

                <p>{card.title}</p>
                <h2>{card.value}</h2>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-bottom">

          <div
            className="dashboard-info-card"
            onClick={() => navigate("/ai-health-assistant")}
            style={{ cursor: "pointer" }}
          >
            <span>🤖</span>
            <h3>AI Health Assistant</h3>

            <p>
              Get AI-powered assistance with your health-related
              questions.
            </p>

            <small>
              Click here to ask your health questions →
            </small>
          </div>

          <div className="dashboard-info-card">
            <span>💙</span>
            <h3>Your Health Matters</h3>

            <p>
              Keep your appointments, medical reports and reminders
              organized in one place.
            </p>

            <small>
              MediCare AI · Intelligent Care
            </small>
          </div>

        </section>

        <footer className="dashboard-footer">
          © 2026 MediCare AI. Your Health, Our Priority.
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;