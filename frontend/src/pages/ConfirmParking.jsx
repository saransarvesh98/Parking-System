import { useState } from "react";
import { confirmParking } from "../services/bookingService";
import { useNavigate } from "react-router-dom";
import "../styles/actionpages.css";

function ConfirmParking() {
  const [slot, setSlot] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const confirm = async () => {
    try {
      const userId = localStorage.getItem("userId");
      const res = await confirmParking({ userId, slot });

      if (res.data.success) {
        setMessage("Parking confirmed. Slot is now Occupied.");
      } else {
        setMessage("You have not reserved this slot.");
      }
    } catch {
      setMessage("Error confirming parking");
    }
  };

  return (
    <div className="action-page">
      <div className="action-card">
        <h2 className="action-title">Confirm Parking</h2>

        <input
          className="action-input"
          placeholder="Enter Slot (A1)"
          value={slot}
          onChange={(e) => setSlot(e.target.value)}
        />

        <button className="action-btn" onClick={confirm}>
          Confirm Parking
        </button>

        <button className="action-btn back-btn" onClick={() => navigate("/dashboard")}>
          ← Back
        </button>

        <p className="action-message">{message}</p>
      </div>
    </div>
  );
}

export default ConfirmParking;