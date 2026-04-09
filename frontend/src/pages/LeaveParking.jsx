import { useState } from "react";
import { leaveParking } from "../services/bookingService";
import { useNavigate } from "react-router-dom";
import "../styles/actionpages.css";

function LeaveParking() {
  const [slot, setSlot] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const leave = async () => {
    try {
      const userId = localStorage.getItem("userId");
      const res = await leaveParking({ userId, slot });

      if (res.data.success) {
        setMessage("Parking ended. Slot is now Available.");
      } else {
        setMessage("You have not occupied this slot.");
      }
    } catch {
      setMessage("Error leaving parking");
    }
  };

  return (
    <div className="action-page">
      <div className="action-card">
        <h2 className="action-title">Leave Parking</h2>

        <input
          className="action-input"
          placeholder="Enter Slot (A1)"
          value={slot}
          onChange={(e) => setSlot(e.target.value)}
        />

        <button className="action-btn" onClick={leave}>
          Leave Parking
        </button>

        <button className="action-btn back-btn" onClick={() => navigate("/dashboard")}>
          ← Back
        </button>

        <p className="action-message">{message}</p>
      </div>
    </div>
  );
}

export default LeaveParking;