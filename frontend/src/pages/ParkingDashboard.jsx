import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import SlotCard from "../components/SlotCard";
import DashboardStats from "../components/DashboardStats";
import ParkingChart from "../components/ParkingChart";
import { getSlots } from "../services/slotService";
import "../styles/parkingdash.css"
import { initializeAIModel, predictPeakTimes } from "../services/AIEngine";

function ParkingDashboard() {

  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState("Loading AI Model predictions...");
  const [vehicleSizeFilter, setVehicleSizeFilter] = useState("All");

  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    reserved: 0,
    occupied: 0
  });
  const name = localStorage.getItem("name")

  useEffect(() => {
    loadSlots();

    // Determine an AI insight based on the model
    initializeAIModel().then(() => {
        const predictions = predictPeakTimes();
        if (predictions) {
            const highestOccupancyIndex = predictions.datasets[0].data.indexOf(Math.max(...predictions.datasets[0].data));
            const peakHour = predictions.labels[highestOccupancyIndex];
            setAiInsight(`AI Prediction: High traffic expected around ${peakHour}. Consider booking a slot early!`);
        }
    }).catch(err => setAiInsight("AI Insights unavailable at the moment."));

    const interval = setInterval(() => {
      loadSlots();
    }, 3000);   // refresh every 3 seconds

    return () => clearInterval(interval);
  }, []);

  const loadSlots = async () => {
    try {
      const res = await getSlots();
      const data = res.data;
      setSlots(data);
      calculateStats(data);
      setLoading(false);
    } catch (error) {
      console.error("Error loading slots:", error);
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    const available = data.filter(s => s.status === "Available").length;
    const reserved = data.filter(s => s.status === "Reserved").length;
    const occupied = data.filter(s => s.status === "Occupied").length;
    setStats({
      total: data.length,
      available,
      reserved,
      occupied
    });
  };

  const groupSlotsByRow = () => {
    const rows = {};
    slots.forEach(slot => {
      const row = slot.slot.charAt(0);
      if (!rows[row]) {
        rows[row] = [];
      }
      rows[row].push(slot);
    });
    return rows;
  };
  
  // Mapping logic for virtual metadata
  const getSlotSizeCategory = (rowChar) => {
      if (['A', 'B'].includes(rowChar)) return 'Compact';
      if (['C', 'D'].includes(rowChar)) return 'Standard';
      return 'Large';
  };
  
  const isSlotCompatible = (slotCategory, filterValue) => {
      if (filterValue === 'All') return true;
      
      const sizes = ['Compact', 'Standard', 'Large'];
      const slotIndex = sizes.indexOf(slotCategory);
      const filterIndex = sizes.indexOf(filterValue);
      
      // A slot must be EQUAL TO OR LARGER than the selected vehicle size
      return slotIndex >= filterIndex;
  };

  if (loading) {
    return (
      <div className="loading">
        Loading Smart Parking System...
      </div>
    );
  }

  const rows = groupSlotsByRow();

  return (
    <div>
      <Navbar />

      <div className="parking-dashboard">
        <div className="dashboard-container">
          <h3 className="welcome-text">Welcome back, {name || 'User'}</h3>
          
          <div className="ai-insight-banner">
            <i>✨</i>
            <div className="insight-text">
              <strong>Smart Recommendation</strong>
              <span>{aiInsight}</span>
            </div>
          </div>

          <div className="dashboard-top">
            <DashboardStats stats={stats} />
            <ParkingChart stats={stats} />
          </div>
          
          <div className="tools-bar glass-panel">
            <label className="filter-label">🚙 Vehicle Size Option:</label>
            <select 
                className="size-filter-select"
                value={vehicleSizeFilter} 
                onChange={(e) => setVehicleSizeFilter(e.target.value)}
            >
                <option value="All">Show All Slots</option>
                <option value="Compact">Compact (Bike / Small Car)</option>
                <option value="Standard">Standard (Sedan)</option>
                <option value="Large">Large (SUV / Van)</option>
            </select>
          </div>

          <div className="theatre-layout">
            <div className="theatre-entrance">
                <span>Garage Entrance ▲</span>
            </div>
            
            <div className="theatre-grid">
              
              <div className="theatre-wing left-wing">
                {Object.keys(rows).filter((r, i) => i % 2 === 0).map((row, index) => {
                  const rowSizeCategory = getSlotSizeCategory(row);
                  const isCompatibleRow = isSlotCompatible(rowSizeCategory, vehicleSizeFilter);

                  return (
                    <div key={row} className={`row-container cascade-anim ${!isCompatibleRow ? 'blurred-row' : ''}`} style={{animationDelay: `${index * 0.15}s`}}>
                      <div className="row-label">
                        Sector {row} <span className="row-badge-span">({rowSizeCategory})</span>
                      </div>
                      <div className="slot-row">
                        {rows[row].map(slot => (
                          <SlotCard
                            key={slot.slot}
                            slot={slot.slot}
                            status={slot.status}
                            bookingTime={slot.booking_time}
                            sizeType={rowSizeCategory}
                            incompatible={!isCompatibleRow}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="theatre-aisle">
                  <div className="aisle-line"></div>
              </div>

              <div className="theatre-wing right-wing">
                {Object.keys(rows).filter((r, i) => i % 2 !== 0).map((row, index) => {
                  const rowSizeCategory = getSlotSizeCategory(row);
                  const isCompatibleRow = isSlotCompatible(rowSizeCategory, vehicleSizeFilter);

                  return (
                    <div key={row} className={`row-container cascade-anim ${!isCompatibleRow ? 'blurred-row' : ''}`} style={{animationDelay: `${index * 0.15}s`}}>
                      <div className="row-label">
                        Sector {row} <span className="row-badge-span">({rowSizeCategory})</span>
                      </div>
                      <div className="slot-row">
                        {rows[row].map(slot => (
                          <SlotCard
                            key={slot.slot}
                            slot={slot.slot}
                            status={slot.status}
                            bookingTime={slot.booking_time}
                            sizeType={rowSizeCategory}
                            incompatible={!isCompatibleRow}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
            
            {!Object.keys(rows).length && <div style={{color: 'white', textAlign:'center', padding: '50px'}}>No parking slot data available to display.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ParkingDashboard;