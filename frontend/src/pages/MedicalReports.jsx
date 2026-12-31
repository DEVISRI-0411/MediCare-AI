
import { useEffect, useState } from "react";
import apiRequest from "../services/api";
import "./MedicalReports.css";

function MedicalReports() {
  const [reports, setReports] = useState([]);
  const [file, setFile] = useState(null);
  const [reportType, setReportType] = useState("Blood Test");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const reportTypes = [
    "Blood Test",
    "Urine Test",
    "X-Ray",
    "MRI Scan",
    "CT Scan",
    "Prescription",
    "Other",
  ];

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/medical-reports/");
      setReports(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a PDF file.");
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const token =
        localStorage.getItem("access_token") ||
        sessionStorage.getItem("access_token");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("report_type", reportType);

      const response = await fetch(
        "http://127.0.0.1:8000/medical-reports/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to upload report."
        );
      }

      setMessage("Medical report uploaded successfully!");
      setFile(null);
      e.target.reset();
      await fetchReports();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleExtract = async (reportId) => {
    try {
      setError("");
      setMessage("");

      const data = await apiRequest(
        `/medical-reports/${reportId}/extract`,
        { method: "POST" }
      );

      setMessage(data.message || "Text extracted successfully!");
      await fetchReports();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSummarize = async (reportId) => {
    try {
      setError("");
      setMessage("");

      const data = await apiRequest(
        `/medical-reports/${reportId}/summarize`,
        { method: "POST" }
      );

      setMessage(data.message || "AI summary generated successfully!");
      await fetchReports();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="medical-reports-page">
      <div className="medical-reports-header">
        <div>
          <p className="medical-reports-label">PATIENT RECORDS</p>
          <h1>Medical Reports</h1>
          <p className="medical-reports-subtitle">
            Upload, manage and understand your medical reports.
          </p>
        </div>
      </div>

      {message && <div className="report-success">{message}</div>}
      {error && <div className="report-error">{error}</div>}

      <section className="report-upload-card">
        <div className="report-section-heading">
          <div>
            <h2>Upload Medical Report</h2>
            <p>Upload your medical documents in PDF format.</p>
          </div>
          <span className="report-icon">📄</span>
        </div>

        <form onSubmit={handleUpload}>
          <div className="report-form-group">
            <label>Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              {reportTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="report-form-group">
            <label>Select PDF File</label>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => setFile(e.target.files[0] || null)}
            />
            <small>PDF only · Maximum file size: 5 MB</small>
          </div>

          {file && (
            <p className="selected-file">
              Selected file: <strong>{file.name}</strong>
            </p>
          )}

          <button
            type="submit"
            className="report-upload-button"
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Upload Report"}
          </button>
        </form>
      </section>

      <section className="report-list-section">
        <div className="report-list-heading">
          <div>
            <h2>Your Medical Reports</h2>
            <p>View and process your uploaded reports.</p>
          </div>

          <button
            className="report-refresh-button"
            onClick={fetchReports}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <div className="report-empty-state">
            Loading medical reports...
          </div>
        ) : reports.length === 0 ? (
          <div className="report-empty-state">
            <span>📂</span>
            <h3>No Medical Reports Yet</h3>
            <p>Upload your first medical report to get started.</p>
          </div>
        ) : (
          <div className="report-cards">
            {reports.map((report) => (
              <div className="report-card" key={report.report_id}>
                <div className="report-card-top">
                  <div className="report-file-icon">📑</div>
                  <div className="report-file-info">
                    <h3>{report.file_name}</h3>
                    <p>{report.report_type || "Medical Report"}</p>
                  </div>
                  <span
                    className={`report-status ${
                      report.processing_status === "Processed"
                        ? "processed"
                        : ""
                    }`}
                  >
                    {report.processing_status}
                  </span>
                </div>

                <p className="report-date">
                  Uploaded:{" "}
                  {report.upload_date
                    ? new Date(report.upload_date).toLocaleString()
                    : "Date unavailable"}
                </p>

                <div className="report-actions">
                  <button
                    onClick={() => handleExtract(report.report_id)}
                  >
                    Extract Text
                  </button>

                  <button
                    onClick={() => handleSummarize(report.report_id)}
                    disabled={!report.extracted_text}
                  >
                    AI Summary
                  </button>
                </div>

                {report.extracted_text && (
                  <div className="report-content">
                    <h4>Extracted Text</h4>
                    <p>{report.extracted_text}</p>
                  </div>
                )}

                {report.ai_summary && (
                  <div className="report-content report-ai-summary">
                    <h4>AI Medical Summary</h4>
                    <p>{report.ai_summary}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default MedicalReports;
