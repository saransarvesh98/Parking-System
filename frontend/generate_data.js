import fs from 'fs';

// We want to generate ~200 rows of parking data
// Columns: timestamp, hour_of_day, occupancy_percentage, duration_minutes, is_anomaly

const rows = [];
rows.push("timestamp,hour_of_day,occupancy_percentage,duration_minutes,is_anomaly");

const startDate = new Date();
startDate.setDate(startDate.getDate() - 10); // Start 10 days ago

for (let i = 0; i < 240; i++) {
    // Generate data for each hour over 10 days
    const current = new Date(startDate.getTime() + i * 60 * 60 * 1000);
    const hour = current.getHours();
    
    // Base occupancy logic: High in morning (9-11) and evening (17-19)
    let baseOccupancy = 20; // 20% base
    if (hour >= 8 && hour <= 11) baseOccupancy = 70;
    if (hour >= 17 && hour <= 19) baseOccupancy = 85;
    if (hour >= 12 && hour <= 16) baseOccupancy = 50;
    
    // Add randomness
    let occupancy = Math.floor(baseOccupancy + (Math.random() * 20 - 10));
    if (occupancy < 0) occupancy = 0;
    if (occupancy > 100) occupancy = 100;
    
    // Generate an event for this hour
    let duration = Math.floor(Math.random() * 120 + 30); // normal duration 30 to 150 mins
    let is_anomaly = 0;

    // Introduce anomalies (~5% chance)
    if (Math.random() < 0.05) {
        is_anomaly = 1;
        // Either very short or very long
        if (Math.random() > 0.5) {
            duration = Math.floor(Math.random() * 10 + 5); // 5-15 mins
        } else {
            duration = Math.floor(Math.random() * 500 + 300); // 300-800 mins
        }
    }

    rows.push(`${current.toISOString()},${hour},${occupancy},${duration},${is_anomaly}`);
}

fs.writeFileSync('./public/dataset.csv', rows.join('\n'));
console.log("Generated public/dataset.csv with 240 rows.");
