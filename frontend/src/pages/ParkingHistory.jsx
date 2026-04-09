import { useEffect, useState } from "react";
import { getHistory } from "../services/bookingService";
import { useNavigate } from "react-router-dom";
import "../styles/actionpages.css";

function ParkingHistory() {
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const userId = localStorage.getItem("userId");
      const res = await getHistory(userId);
      setHistory(res.data);
    } catch {
      alert("Failed to load history");
    }
  };

  return (
    <div className="action-page">
      <div className="action-card">
        <h2 className="action-title">Parking History</h2>

        <table className="action-table">
          <thead>
            <tr>
              <th>Slot</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {history.map((h, i) => (
              <tr key={i}>
                <td>{h.slot}</td>
                <td>{h.booking_time}</td>
                <td>{h.status}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <button className="action-btn back-btn" onClick={() => navigate("/dashboard")}>
          ← Back
        </button>
      </div>
    </div>
  );
}

export default ParkingHistory;