// Function to get network data
function getNetworkData() {
    fetch('/api/network_data')
        .then(response => response.json())
        .then(data => {
            console.log('Network Data:', data); // Log the entire response to inspect it
            const infoBox = document.getElementById('network-info');
            infoBox.innerHTML = `
                <h3>Network Data</h3>
                <p>Traffic Load: ${data["Traffic Load"] || "N/A"} Mbps</p>
                <p>Latency: ${data["Latency"] || "N/A"} ms</p>
                <p>Packet Loss: ${data["Packet Loss"] || "N/A"} %</p>
            `;
        })
        .catch(error => console.error('Error fetching network data:', error));
}

// Function to predict network congestion
function predictCongestion() {
    fetch('/api/predict_congestion')
        .then(response => response.json())
        .then(data => {
            const infoBox = document.getElementById('congestion-info');
            infoBox.innerHTML = `<h3>Congestion Prediction</h3><p>${data.prediction === 1 ? "Yes" : "No"}</p>`;
        })
        .catch(error => console.error('Error predicting congestion:', error));
}

// Function to download the network report
function downloadReport() {
    window.location.href = '/api/download_report';
}

// Function to open settings page
function openSettings() {
    window.location.href = '/settings';
}

// Function to show congestion alert
function showCongestionAlert(message, level) {
    const alertBox = document.getElementById("congestion-alert");
    alertBox.innerHTML = message;
    alertBox.className = `alert ${level}`;
    alertBox.style.display = "block";

    // Auto-hide after 5 seconds
    setTimeout(() => {
        alertBox.style.display = "none";
    }, 5000);
}

// Fetch network data every 2 seconds
setInterval(fetchNetworkData, 2000);

// Function to fetch network data and expansion recommendations
function fetchNetworkData() {
    fetch("/api/network_data")
        .then(response => response.json())
        .then(data => {
            console.log('Fetched Network Data:', data); // Log the data

            // Update network info
            document.getElementById("traffic-load").textContent = "Traffic Load: " + (data["Traffic Load"] || "N/A") + " Mbps";
            document.getElementById("latency").textContent = "Latency: " + (data["Latency"] || "N/A") + " ms";
            document.getElementById("packet-loss").textContent = "Packet Loss: " + (data["Packet Loss"] || "N/A") + " %";
            document.getElementById("congestion").textContent = "Congestion Prediction: " + (data["Congestion Prediction"] === 1 ? "Yes" : "No");

            // Show alert if congestion is detected
            if (data["Congestion Prediction"] === 1) {
                showCongestionAlert("⚠️ High Congestion Detected! Consider expanding capacity.", "high");
            }

            // Update the traffic chart
            trafficChart.data.labels.push(data.time || new Date().toLocaleTimeString()); // Use time or current time
            trafficChart.data.datasets[0].data.push(data["Traffic Load"]);

            // Keep the chart to show only the last 10 data points
            if (trafficChart.data.labels.length > 10) {
                trafficChart.data.labels.shift();
                trafficChart.data.datasets[0].data.shift();
            }

            trafficChart.update();
        })
        .catch(error => console.error("Error fetching network data:", error));
}

// Chart.js for real-time traffic visualization
const trafficChartCtx = document.getElementById("trafficChart").getContext("2d");
const trafficChart = new Chart(trafficChartCtx, {
    type: "line",
    data: {
        labels: [],
        datasets: [{
            label: "Traffic (Mbps)",
            data: [],
            borderColor: "blue",
            borderWidth: 2,
            fill: false
        }]
    },
    options: {
        responsive: true,
        scales: {
            x: { title: { display: true, text: "Time" } },
            y: { title: { display: true, text: "Traffic Load (Mbps)" } }
        }
    }
});

// Chatbot handling
document.addEventListener("DOMContentLoaded", function () {
    const chatbotToggle = document.getElementById("chatbot-toggle");
    const chatbotContainer = document.getElementById("chatbot-container");
    const chatbotMessages = document.getElementById("chatbot-messages");
    const chatbotInput = document.getElementById("chatbot-input");
    const chatbotSend = document.getElementById("chatbot-send");

    // Toggle chatbot visibility
    chatbotToggle.addEventListener("click", function () {
        chatbotContainer.style.display = chatbotContainer.style.display === "none" ? "block" : "none";
    });

    // Send message to chatbot
    chatbotSend.addEventListener("click", function () {
        const userMessage = chatbotInput.value;
        if (!userMessage) return;

        chatbotMessages.innerHTML += `<div><strong>You:</strong> ${userMessage}</div>`;

        fetch("/api/chatbot", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: userMessage }),
        })
        .then(response => response.json())
        .then(data => {
            chatbotMessages.innerHTML += `<div><strong>Maryam:</strong> ${data.response}</div>`;
            chatbotInput.value = "";
        });
    });
});

// Handle chatbot icon toggle
document.getElementById('chatbot-icon').addEventListener('click', function() {
    toggleChatbot();
});

function toggleChatbot() {
    const chatbotContainer = document.getElementById('chatbot-container');
    chatbotContainer.classList.toggle('hidden');
}

// Optional: Automatically send a message when the 'Enter' key is pressed
document.getElementById("chatbot-input").addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        document.getElementById("chatbot-send").click();
    }
});
// Function to send user input to chatbot
function sendToChatbot(userMessage) {
    fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMessage }),
    })
    .then(response => response.json())
    .then(data => {
        if (userMessage.toLowerCase().includes("traffic load")) {
            // Fetch current traffic data for the chatbot response
            fetch('/api/network_data')
                .then(response => response.json())
                .then(data => {
                    const trafficLoad = data["Traffic Load"];
                    chatbotMessages.innerHTML += `<div><strong>Maryam:</strong> The current traffic load is ${trafficLoad || "unavailable"} Mbps.</div>`;
                })
                .catch(error => {
                    chatbotMessages.innerHTML += `<div><strong>Maryam:</strong> Sorry, I couldn't retrieve the traffic load at the moment.</div>`;
                });
        } else {
            // Handle other chatbot responses
            chatbotMessages.innerHTML += `<div><strong>Maryam:</strong> ${data.response}</div>`;
        }
        chatbotInput.value = "";
    })
    .catch(error => {
        chatbotMessages.innerHTML += `<div><strong>Maryam:</strong> I couldn't process that request.</div>`;
    });
}

// Event listener to handle chatbot input
document.getElementById("chatbot-send").addEventListener("click", function () {
    const userMessage = document.getElementById("chatbot-input").value;
    if (!userMessage) return;

    chatbotMessages.innerHTML += `<div><strong>You:</strong> ${userMessage}</div>`;
    sendToChatbot(userMessage); // Send the user message to the chatbot
});

function goToHomePage() {
    window.location.href = '/';
}

// Function to save user settings
function saveSettings() {
    const language = document.getElementById("language").value;
    const theme = document.getElementById("theme").value;

    // Store settings in localStorage
    localStorage.setItem("language", language);
    localStorage.setItem("theme", theme);

    // Apply theme instantly
    applyTheme(theme);

    alert("Settings saved!");
}

// Function to apply the theme
function applyTheme(theme) {
    if (theme === "dark") {
        document.body.classList.add("dark-mode");
    } else {
        document.body.classList.remove("dark-mode");
    }
}

// Function to load settings on page load
function loadSettings() {
    const savedLanguage = localStorage.getItem("language") || "english";
    const savedTheme = localStorage.getItem("theme") || "light";

    document.getElementById("language").value = savedLanguage;
    document.getElementById("theme").value = savedTheme;

    // Apply the saved theme
    applyTheme(savedTheme);
}

// Run function on page load
document.addEventListener("DOMContentLoaded", loadSettings);

document.addEventListener("DOMContentLoaded", function () {
    const darkModeToggle = document.getElementById("darkModeToggle");
    const body = document.body;

    // Check if dark mode is enabled in localStorage
    if (localStorage.getItem("darkMode") === "enabled") {
        body.classList.add("dark-mode");
        darkModeToggle.checked = true;
    }

    // Toggle dark mode on button click
    darkModeToggle.addEventListener("change", function () {
        if (darkModeToggle.checked) {
            body.classList.add("dark-mode");
            localStorage.setItem("darkMode", "enabled");
        } else {
            body.classList.remove("dark-mode");
            localStorage.setItem("darkMode", "disabled");
        }
    });
});
// Add event listener for theme change
document.getElementById('theme').addEventListener('change', function () {
    const selectedTheme = this.value;
    if (selectedTheme === 'dark') {
        document.body.classList.add('dark-mode');  // Add dark mode class
    } else {
        document.body.classList.remove('dark-mode');  // Remove dark mode class
    }
});

// On page load, check for saved theme preference
window.onload = function () {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');  // Apply dark mode on page load
        document.getElementById('theme').value = 'dark';  // Set dropdown to dark mode
    }
};

// Save settings (dark mode preference) to localStorage
function saveSettings() {
    const selectedTheme = document.getElementById('theme').value;
    localStorage.setItem('theme', selectedTheme);
    alert('Settings Saved!');
}

// Navigate to Home Page
function goToHomePage() {
    window.location.href = '/';  // Update with your home page URL if needed
}
