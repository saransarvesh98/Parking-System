import Papa from 'papaparse';
import * as brain from 'brain.js';

// We will store the trained network instances in memory
let occupancyNet = null;
let anomalyNet = null;
let isTraining = false;
let trainingPromise = null;

/**
 * Initialize and train the Models using the generated dataset.csv
 */
export const initializeAIModel = async () => {
    if (occupancyNet && anomalyNet) return; 
    if (isTraining) return trainingPromise;

    isTraining = true;
    
    trainingPromise = new Promise((resolve, reject) => {
        Papa.parse('/dataset.csv', {
            download: true,
            header: true,
            dynamicTyping: true,
            complete: function(results) {
                const data = results.data.filter(row => row.hour_of_day !== undefined && row.duration_minutes !== undefined);
                
                // 1. Train Peak Time Predictor (FeedForward Network)
                const peakTrainingData = data.map(item => ({
                    input: [item.hour_of_day / 23.0], 
                    output: [item.occupancy_percentage / 100.0]
                }));

                occupancyNet = new brain.NeuralNetwork({ hiddenLayers: [4] });
                occupancyNet.train(peakTrainingData, { iterations: 200, errorThresh: 0.01 });
                
                // 2. Train Anomaly Detection (AutoEncoder Neural Network)
                // We train it to reconstruct normal parking duration times
                // We exclude injected anomalies from the training set, or train on everything.
                // An autoencoder will learn the common patterns. Anomalies will yield high reconstruction error.
                const normalData = data.filter(item => item.is_anomaly === 0);
                const anomalyTrainingData = normalData.map(item => ({
                    // Normalize duration: assuming max normal is around 200 minutes
                    input: [Math.min(item.duration_minutes / 200.0, 1.0)], 
                    output: [Math.min(item.duration_minutes / 200.0, 1.0)]
                }));

                anomalyNet = new brain.NeuralNetwork({ hiddenLayers: [3] });
                anomalyNet.train(anomalyTrainingData, { iterations: 200, errorThresh: 0.01 });

                console.log("Brain.js ML Models Trained successfully for Smart Parking!");
                isTraining = false;
                resolve();
            },
            error: function(err) {
                console.error("AI Training failed to load dataset", err);
                isTraining = false;
                reject(err);
            }
        });
    });

    return trainingPromise;
};

/**
 * 1. Peak Time Detection
 */
export const predictPeakTimes = () => {
    const labels = [];
    const data = [];
    
    if (!occupancyNet) return null;

    for (let i = 0; i < 24; i++) {
        labels.push(`${i}:00`);
        const result = occupancyNet.run([i / 23.0]); 
        const predicted = Math.max(0, Math.min(100, Math.round(result[0] * 100)));
        data.push(predicted);
    }

    return {
        labels,
        datasets: [{
            label: 'AI Predicted Traffic Volatility %',
            data: data,
            borderColor: '#818cf8', /* Indigo 400 */
            borderWidth: 3,
            backgroundColor: (context) => {
                const chart = context.chart;
                const {ctx, chartArea} = chart;
                if (!chartArea) return 'rgba(129, 140, 248, 0.2)';
                const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                gradient.addColorStop(0, 'rgba(129, 140, 248, 0.8)');
                gradient.addColorStop(0.5, 'rgba(129, 140, 248, 0.2)');
                gradient.addColorStop(1, 'rgba(129, 140, 248, 0.01)');
                return gradient;
            },
            tension: 0.5, /* Smoother bezier curve */
            fill: true,
            pointBackgroundColor: '#0f172a',
            pointBorderColor: '#818cf8',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 7,
            pointHoverBackgroundColor: '#818cf8',
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 2
        }]
    };
};

/**
 * 2. Anomaly Detection (Machine Learning AutoEncoder)
 * Runs live events through the AutoEncoder. If reconstruction error is high > anomaly!
 */
export const detectAnomalies = (events) => {
    let anomalies = [];
    if (!anomalyNet) return anomalies;

    events.forEach(event => {
        if (event.type === 'duration') {
            const normalizedInput = Math.min(event.value / 200.0, 1.5); // Cap at 1.5 for extremes
            const output = anomalyNet.run([normalizedInput])[0];
            
            // Calculate Reconstruction Error (MSE)
            const error = Math.abs(normalizedInput - output);
            
            // If error is high, the model has never seen this pattern -> Anomaly!
            if (error > 0.15) {
                const severity = error > 0.3 ? 'Critical' : 'High';
                anomalies.push({
                    id: event.id,
                    severity: severity,
                    message: `ML Alert: Unusual parking duration detected for ${event.vehicle} (${event.value} mins). Reconstruction Error: ${error.toFixed(2)}`,
                    timestamp: new Date().toISOString()
                });
            }
        }
        
        // Frequency is kept rules-based as it usually relies on specific rate limiting logic
        if (event.type === 'frequency' && event.value > 3) {
            anomalies.push({
                id: event.id,
                severity: 'High',
                message: `Potential misuse: User ${event.user} booked ${event.value} slots in rapid succession.`,
                timestamp: new Date().toISOString()
            });
        }
    });

    return anomalies;
};

// Helper mock data feed for the UI to digest live events
export const generateMockEvents = () => {
    return [
        { id: 1, type: 'duration', vehicle: 'TN-01-AB-1234', value: 100 },  // Normal: ~100 mins
        { id: 2, type: 'duration', vehicle: 'KA-05-XY-9999', value: 450 },  // Anomaly ML Test
        { id: 4, type: 'duration', vehicle: 'KL-07-CD-5678', value: 5 },    // Anomaly ML Test
        { id: 5, type: 'duration', vehicle: 'MH-12-EF-3333', value: 60 },   // Normal: ~60 mins
    ];
};
