import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function ParkingChart({stats}){

const data = {
  labels: ["Available", "Reserved", "Occupied"],
  datasets: [{
    data: [stats.available, stats.reserved, stats.occupied],
    backgroundColor: [
      "rgba(16, 185, 129, 0.8)", /* Emerald */
      "rgba(245, 158, 11, 0.8)", /* Amber */
      "rgba(239, 68, 68, 0.8)"   /* Red */
    ],
    borderColor: [
      "rgba(16, 185, 129, 1)",
      "rgba(245, 158, 11, 1)",
      "rgba(239, 68, 68, 1)"
    ],
    borderWidth: 2,
    hoverOffset: 6
  }]
};

return(
  <div style={{width:"250px", display: "flex", flexDirection: "column", alignItems: "center"}}>
    <h3 style={{margin: '0 0 15px 0', fontSize: '16px', color: '#94a3b8', fontWeight: 600}}>System Capacity</h3>
    <Doughnut data={data} options={{
      cutout: '70%',
      plugins: {
        legend: { display: false }, /* Hide default legend */
        tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            titleColor: '#f8fafc',
            bodyColor: '#e2e8f0',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            padding: 12,
            callbacks: { label: (context) => ` ${context.label}: ${context.parsed} Slots` }
        }
      }
    }} />
  </div>
)

}

export default ParkingChart