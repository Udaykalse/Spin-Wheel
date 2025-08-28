const wheel = document.getElementById("wheel");
const spinBtn = document.getElementById("spin-btn");
const finalValue = document.getElementById("final-value");
const lastResult = document.getElementById("last-result");
const spinCount = document.getElementById("spin-count");
const confettiContainer = document.querySelector(".confetti-container");

// Prize configuration with colors and values
const prizes = [
  { minDegree: 0, maxDegree: 30, value: 50, label: "$50", color: "#FF6384" },
  { minDegree: 31, maxDegree: 90, value: 10, label: "$10", color: "#36A2EB" },
  { minDegree: 91, maxDegree: 150, value: 100, label: "$100", color: "#FFCE56" },
  { minDegree: 151, maxDegree: 210, value: 5, label: "$5", color: "#4BC0C0" },
  { minDegree: 211, maxDegree: 270, value: 20, label: "$20", color: "#9966FF" },
  { minDegree: 271, maxDegree: 330, value: 500, label: "JACKPOT", color: "#FF9F40" },
  { minDegree: 331, maxDegree: 360, value: 50, label: "$50", color: "#FF6384" }
];

// Prepare data for the chart
const data = Array(prizes.length).fill(100 / prizes.length);
const pieColors = prizes.map(prize => prize.color);
const labels = prizes.map(prize => prize.label);

// Initialize chart
let myChart = new Chart(wheel, {
  plugins: [ChartDataLabels],
  type: "pie",
  data: {
    labels: labels,
    datasets: [
      {
        backgroundColor: pieColors,
        data: data,
        borderWidth: 0,
        borderRadius: 5,
        hoverOffset: 5
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: true,
    animation: {
      duration: 0
    },
    layout: {
      padding: 20
    },
    plugins: {
      tooltip: {
        enabled: true,
        callbacks: {
          label: function(context) {
            return `Win: ${context.label}`;
          }
        }
      },
      legend: {
        display: false
      },
      datalabels: {
        color: "#ffffff",
        font: {
          size: 14,
          weight: "bold",
          family: "Poppins"
        },
        textStrokeColor: "#000000",
        textStrokeWidth: 2,
        formatter: (value, context) => {
          return context.chart.data.labels[context.dataIndex];
        },
      },
    },
  },
});

// Get current spin count from localStorage or initialize
let currentSpinCount = parseInt(localStorage.getItem('spinCount')) || 0;
spinCount.textContent = currentSpinCount;

// Get last result from localStorage or initialize
let lastResultValue = localStorage.getItem('lastResult') || '-';
lastResult.textContent = lastResultValue;

// Function to determine prize based on rotation angle
const determinePrize = (angleValue) => {
  // Normalize angle to be between 0-360
  const normalizedAngle = angleValue % 360;
  
  for (let prize of prizes) {
    if (normalizedAngle >= prize.minDegree && normalizedAngle <= prize.maxDegree) {
      return prize;
    }
  }
  return prizes[0]; // Fallback
};

// Create confetti animation
const createConfetti = (prize) => {
  // Only show confetti for larger prizes
  if (prize.value < 50) return;
  
  confettiContainer.innerHTML = '';
  const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];
  
  for (let i = 0; i < 100; i++) {
    const confetti = document.createElement('div');
    confetti.classList.add('confetti');
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animation = `confettiFall ${Math.random() * 3 + 2}s linear forwards`;
    confetti.style.animationDelay = Math.random() * 2 + 's';
    confettiContainer.appendChild(confetti);
  }
  
  // Remove confetti after animation completes
  setTimeout(() => {
    confettiContainer.innerHTML = '';
  }, 5000);
};

// Spin button click event
spinBtn.addEventListener("click", () => {
  // Disable button during spin
  spinBtn.disabled = true;
  spinBtn.classList.add("spinning");
  finalValue.innerHTML = `<p>Spinning...</p>`;
  finalValue.classList.remove("winner");
  
  // Generate random rotation (multiple full rotations plus prize segment)
  const fullRotations = 5 + Math.floor(Math.random() * 5); // 5-9 full rotations
  const randomDegree = Math.floor(Math.random() * 360); // Final position
  const totalRotation = fullRotations * 360 + randomDegree;
  
  // Animation variables
  let currentRotation = myChart.options.rotation || 0;
  const rotationSpeed = 20; // ms per frame
  const slowdownThreshold = fullRotations * 360 * 0.7; // Start slowing down after 70% of rotations
  let speed = 20; // Initial speed (degrees per frame)
  let deceleration = 0.4; // Deceleration rate
  
  const rotateWheel = () => {
    if (currentRotation < totalRotation) {
      // Apply deceleration after threshold
      if (currentRotation > slowdownThreshold && speed > 1) {
        speed -= deceleration;
      }
      
      currentRotation += speed;
      myChart.options.rotation = currentRotation % 360;
      myChart.update();
      
      requestAnimationFrame(rotateWheel);
    } else {
      // Animation complete
      const prize = determinePrize(randomDegree);
      
      // Update UI with result
      finalValue.innerHTML = `<p>Congratulations! You won: ${prize.label}</p>`;
      
      // Special treatment for jackpot
      if (prize.value === 500) {
        finalValue.classList.add("winner");
        createConfetti(prize);
        
        // Play success sound (hypothetical)
        // playSound('jackpot');
      }
      
      // Update stats
      currentSpinCount++;
      spinCount.textContent = currentSpinCount;
      lastResult.textContent = prize.label;
      
      // Save to localStorage
      localStorage.setItem('spinCount', currentSpinCount);
      localStorage.setItem('lastResult', prize.label);
      
      // Re-enable button
      spinBtn.disabled = false;
      spinBtn.classList.remove("spinning");
    }
  };
  
  // Start animation
  rotateWheel();
});

// Initialize with some rotation for visual appeal
myChart.options.rotation = Math.floor(Math.random() * 360);
myChart.options.animation.duration = 2000;
myChart.update();