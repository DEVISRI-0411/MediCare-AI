import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Appointments from "./pages/Appointments";
import MedicalReports from "./pages/MedicalReports";
import MedicalHistory from "./pages/MedicalHistory";
import MedicationReminders from "./pages/MedicationReminders";
import AIHealthAssistant from "./pages/AIHealthAssistant";
import PatientProfile from "./pages/PatientProfile";
import Notifications from "./pages/Notifications";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/medical-reports" element={<MedicalReports />} />
        <Route path="/medical-history" element={<MedicalHistory />} />

        <Route
          path="/medication-reminders"
          element={<MedicationReminders />}
        />

        <Route
          path="/ai-health-assistant"
          element={<AIHealthAssistant />}
        />

        <Route
          path="/profile"
          element={<PatientProfile />}
        />

        <Route
          path="/notifications"
          element={<Notifications />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;