import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { bookSlot } from "../services/bookingService";
import QRDisplay from "../components/QRDisplay";
import "../styles/actionpages.css";

// Same virtual metadata logic as the dashboard
const getSlotSizeCategory = (slotString) => {
    if (!slotString) return 'Standard';
    const rowChar = slotString.charAt(0).toUpperCase();
    if (['A', 'B'].includes(rowChar)) return 'Compact Vehicle';
    if (['C', 'D'].includes(rowChar)) return 'Standard Vehicle';
    return 'Large Vehicle';
};

function BookingPage() {
  const { slot } = useParams();
  const [booked, setBooked] = useState(false);
  const navigate = useNavigate();

  const reserve = async () => {
    const userId = localStorage.getItem("userId");

    await bookSlot({ userId, slot });
    setBooked(true);
  };

  const slotSize = getSlotSizeCategory(slot);

  return (
    <div className="action-page">
      <div className="action-card">
        <h2 className="action-title">Reserve Slot</h2>

        <h3>Slot: {slot}</h3>
        <p className="slot-size-indicator" style={{color: '#94a3b8', marginBottom: '20px'}}>
             🚙 Suitable for: <strong>{slotSize}</strong>
        </p>

        {!booked ? (
          <button className="action-btn" onClick={reserve}>
            Confirm Reservation
          </button>
        ) : (
          <div className="qr-section">
             <p style={{color: '#4ade80', fontWeight: 'bold', marginBottom: '15px'}}>Successfully Reserved!</p>
             <QRDisplay value={slot} />
          </div>
        )}

        <button className="action-btn back-btn" onClick={() => navigate("/dashboard")} style={{marginTop: '20px'}}>
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default BookingPage;