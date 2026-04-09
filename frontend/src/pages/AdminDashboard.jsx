import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/admindash.css";
// AI imports
import { initializeAIModel, predictPeakTimes, detectAnomalies, generateMockEvents } from "../services/AIEngine";
import QRScannerComponent from "../components/QRScannerComponent";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

function AdminDashboard() {
  const [slots, setSlots] = useState([]);
  const [peakTimeChart, setPeakTimeChart] = useState(null);
  const [anomalies, setAnomalies] = useState([]);
  const [loadingAI, setLoadingAI] = useState(true);
  const [showScanner, setShowScanner] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem("role");

    if (role !== "ADMIN") {
      navigate("/dashboard");
      return;
    }

    loadSlots();

    // Train AI and Load predictions
    initializeAIModel().then(() => {
      setPeakTimeChart(predictPeakTimes());
      const mockEvents = generateMockEvents();
      setAnomalies(detectAnomalies(mockEvents));
      setLoadingAI(false);
    }).catch(() => {
      setLoadingAI(false);
    });

    const interval = setInterval(() => {
      loadSlots();
    }, 5000);

    return () => clearInterval(interval);
  }, [navigate]);

  const loadSlots = async () => {
    try {
      const res = await API.get("/slots");
      setSlots(res.data);
    } catch (e) {
      // Intentionally silences alert for mock demo if backend isn't up
    }
  };

  const updateSlot = async (slot, status) => {
    try {
      await API.post("/admin/updateSlot", {
        slot,
        status,
      });
      loadSlots();
    } catch (e) {
      console.log("Backend offline, simulating update locally for Demo");
      // Fallback: update local state if backend is down
      setSlots(prevSlots => 
        prevSlots.map(s => 
          s.slot === slot ? { ...s, status } : s
        )
      );
    }
  };

  const handleScanSuccess = (decodedText) => {
    setShowScanner(false);
    updateSlot(decodedText, "Occupied");
    alert(`Reservation for slot ${decodedText} confirmed! Changed to Occupied.`);
  };

  return (
    <div className="admin-container">
      <h2 className="dashboard-title">Command Center</h2>

      <div className="ai-dashboard-widgets">
        {/* Peak Time AI Chart Widget */}
        <div className="ai-widget glass-panel">
          <h3>Predicted Peak Traffic</h3>
          <div className="chart-container">
            {loadingAI ? (
              <div style={{ color: '#818cf8', display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{animation: 'pulse 1.5s infinite'}}>🤖 Training ML Model...</span>
              </div>
            ) : peakTimeChart ? <Line
              data={peakTimeChart}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: { 
                    legend: { display: false }, /* Hide default legend for sleekness */
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleColor: '#818cf8',
                        bodyColor: '#e2e8f0',
                        borderColor: 'rgba(129, 140, 248, 0.3)',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: false,
                        callbacks: { label: (context) => `Traffic: ${context.parsed.y}%` }
                    }
                },
                scales: {
                  x: { 
                      ticks: { color: "#64748b", font: {size: 11} },
                      grid: { display: false } 
                  },
                  y: { 
                      ticks: { color: "#64748b", font: {size: 11}, stepSize: 25 },
                      grid: { color: 'rgba(255, 255, 255, 0.05)', borderDash: [5, 5] },
                      beginAtZero: true,
                      max: 100
                  }
                }
              }}
            /> : null}
          </div>
        </div>

        {/* Anomaly Detection Feedback */}
        <div className="ai-widget glass-panel">
          <h3>Live AI Anomalies</h3>
          <div className="anomalies-feed">
            {anomalies.length > 0 ? anomalies.map((anomaly, idx) => (
              <div key={idx} className={`anomaly-card ${anomaly.severity.toLowerCase()}`}>
                <div className="anomaly-header">
                  <strong>{anomaly.severity} Alert</strong>
                  <small>{new Date(anomaly.timestamp).toLocaleTimeString()}</small>
                </div>
                <p>{anomaly.message}</p>
              </div>
            )) : (
              <div className="no-anomalies">No anomalies detected. Operations normal.</div>
            )}
          </div>
        </div>
      </div>

      <div className="admin-dashboard glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ margin: 0 }}>Live Parking Status</h3>
          <button 
            className="action-btn" 
            style={{ width: 'auto', padding: '10px 20px', margin: 0, fontSize: '14px' }}
            onClick={() => setShowScanner(!showScanner)}
          >
            {showScanner ? "Close Scanner" : "💳 Scan Entry QR"}
          </button>
        </div>

        {showScanner && (
          <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h4 style={{ color: '#4ade80', marginBottom: '10px' }}>Scan User's Reservation QR</h4>
            <QRScannerComponent onScanSuccess={handleScanSuccess} />
          </div>
        )}

        <table>
          <thead>
            <tr>
              <th>Slot</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {slots.map((s) => (
              <tr key={s.slot}>
                <td>{s.slot}</td>

                {/*  STATUS BADGE */}
                <td>
                  <span className={`status-badge ${s.status.toLowerCase()}`}>
                    {s.status}
                  </span>
                </td>

                <td>
                  {/*  BUTTONS WITH DISABLE LOGIC */}
                  <button
                    className="available-btn"
                    disabled={s.status === "Available"}
                    onClick={() => updateSlot(s.slot, "Available")}
                  >
                    Available
                  </button>

                  <button
                    className="reserved-btn"
                    disabled={s.status === "Reserved"}
                    onClick={() => updateSlot(s.slot, "Reserved")}
                  >
                    Reserve
                  </button>

                  <button
                    className="occupied-btn"
                    disabled={s.status === "Occupied"}
                    onClick={() => updateSlot(s.slot, "Occupied")}
                  >
                    Occupy
                  </button>
                </td>
              </tr>
            ))}
            {slots.length === 0 && (
              <tr>
                <td colSpan="3" style={{ color: '#94a3b8' }}>Waiting for slot data or no system active...</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminDashboard;