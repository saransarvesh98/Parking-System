function DashboardStats({ stats }) {

  return (
    <div className="stats-container">

      <div className="stat-card">
        <h3>Total</h3>
        <p>{stats.total}</p>
      </div>

      <div className="stat-card available">
        <h3>Available</h3>
        <p>{stats.available}</p>
      </div>

      <div className="stat-card reserved">
        <h3>Reserved</h3>
        <p>{stats.reserved}</p>
      </div>

      <div className="stat-card occupied">
        <h3>Occupied</h3>
        <p>{stats.occupied}</p>
      </div>

    </div>
  );
}

export default DashboardStats;