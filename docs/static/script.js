// === Demo Script for GitHub Pages (no backend) ===

// Chart.js setup
let ctx = document.getElementById('trafficChart').getContext('2d');
let trafficChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Traffic (Mbps)',
            borderColor: 'blue',
            data: []
        }]
    },
    options: {
        responsive: true,
        scales: {
            y: { beginAtZero: true }
        }
    }
});

// Utility: generate random network values
function randomNetworkData() {
    return {
        traffic: (Math.random() * 100).toFixed(2),    // Mbps
        latency: (Math.random() * 50).toFixed(2),     // ms
        packetLoss: (Math.random() * 5).toFixed(2),   // %
        congestion: Math.random() > 0.7 ? "Yes" : "No",
        recommendation: "Consider upgrading router #" + Math.floor(Math.random() * 10)
    };
}

// === Button functions ===
function getNetworkData() {
    let data = randomNetworkData();

    // Update chart
    let t = new Date().toLocaleTimeString();
    trafficChart.data.labels.push(t);
    trafficChart.data.datasets[0].data.push(data.traffic);
    trafficChart.update();

    // Update info
    document.getElementById('traffic-load').textContent = `Traffic Load: ${data.traffic} Mbps`;
    document.getElementById('latency').textContent = `Latency: ${data.latency} ms`;
    document.getElementById('packet-loss').textContent = `Packet Loss: ${data.packetLoss}%`;
    document.getElementById('congestion').textContent = `Congestion: ${data.congestion}`;
    document.getElementById('expansion-recommendation').textContent = data.recommendation;
}

function predictCongestion() {
    let msg = Math.random() > 0.5
        ? "⚠️ High risk of congestion detected!"
        : "✅ Network looks healthy.";
    let alertBox = document.getElementById('congestion-alert');
    alertBox.textContent = msg;
    alertBox.style.display = "block";
    alertBox.style.color = msg.includes("⚠️") ? "red" : "green";
}

function downloadReport() {
    let text = `
Network Report
==============
${document.getElementById('traffic-load').textContent}
${document.getElementById('latency').textContent}
${document.getElementById('packet-loss').textContent}
${document.getElementById('congestion').textContent}
${document.getElementById('expansion-recommendation').textContent}
    `;
    let blob = new Blob([text], { type: "text/plain" });
    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "network_report.txt";
    link.click();
}

function openSettings() {
    alert("⚙️ Settings page not available in demo.");
}

// === Chatbot (fake) ===
document.getElementById('chatbot-toggle').addEventListener('click', () => {
    document.getElementById('chatbot-container').classList.toggle('hidden');
});

document.getElementById('chatbot-send').addEventListener('click', () => {
    let input = document.getElementById('chatbot-input');
    let msgBox = document.getElementById('chatbot-messages');

    let userMsg = document.createElement("div");
    userMsg.textContent = "You: " + input.value;
    msgBox.appendChild(userMsg);

    let botMsg = document.createElement("div");
    botMsg.textContent = "MaryamBot 🤖: " + "Interesting! (demo response)";
    msgBox.appendChild(botMsg);

    input.value = "";
});
