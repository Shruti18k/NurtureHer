// Wait until the DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {

  // ==================== Navbar Hamburger ====================
  const hamburger = document.getElementById("hamburger");
  const menu = document.getElementById("menu");

  if (hamburger) {
    hamburger.addEventListener("click", () => {
      menu.classList.toggle("active");
    });
  }

  // ==================== Modal Elements ====================
  const startBtn = document.getElementById("startTracking");
  const modal = document.getElementById("questionnaireModal");
  const closeModal = document.getElementById("closeModal");
  const form = document.getElementById("questionnaireForm");

  // Open Modal
  if (startBtn && modal) {
    startBtn.addEventListener("click", () => {
      modal.style.display = "flex";
    });
  }

  // Close Modal on X
  if (closeModal && modal) {
    closeModal.addEventListener("click", () => {
      modal.style.display = "none";
    });
  }

  // Close Modal when clicking outside
  window.addEventListener("click", (e) => {
    if (modal && e.target === modal) {
      modal.style.display = "none";
    }
  });

  // ==================== Form Submit ====================
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      // Collect form data
      const data = {
        age: form.age.value,
        dob: form.dob.value,
        periodDuration: form.periodDuration.value,
        regularity: form.regularity.value,
        flow: form.flow.value,
        pain: form.pain.value,
        symptoms: Array.from(form.querySelectorAll("input[name='symptoms']:checked")).map(cb => cb.value),
        familyHistory: form.familyHistory.value
      };

      // Save to localStorage
      localStorage.setItem("userData", JSON.stringify(data));

      // Close modal
      modal.style.display = "none";

      // Redirect to dashboard
      window.location.href = "dashboard.html";
    });
  }

  // ==================== Dashboard Charts ====================
  if (document.getElementById('cycleChart')) {
    const data = JSON.parse(localStorage.getItem('userData'));
    if (!data) return;

    const periodHealthDiv = document.getElementById('periodHealth');
    const pcodSymptomsDiv = document.getElementById('pcodSymptoms');
    const cycleChartCanvas = document.getElementById('cycleChart');
    const flowChartCanvas = document.getElementById('flowChart');
    const painChartCanvas = document.getElementById('painChart');
    const riskChartCanvas = document.getElementById('riskChart');
    const symptomsChartCanvas = document.getElementById('symptomsChart');
    const insightsDiv = document.getElementById('insights');

    // ----------- Charts Helper Function -----------
    function createChart(canvas, type, labels, dataArray, bgColors) {
      new Chart(canvas, {
        type: type,
        data: {
          labels: labels,
          datasets: [{ data: dataArray, backgroundColor: bgColors }]
        },
        options: { responsive: true, plugins: { legend: { display: false } } }
      });
    }

    // ----------- Period Health Info -----------
    if (periodHealthDiv) {
      periodHealthDiv.innerHTML = `
        <p><strong>Age:</strong> ${data.age}</p>
        <p><strong>Date of Birth:</strong> ${data.dob}</p>
        <p><strong>Period Duration:</strong> ${data.periodDuration}</p>
        <p><strong>Cycle Regularity:</strong> ${data.regularity}</p>
        <p><strong>Flow Intensity:</strong> ${data.flow}</p>
        <p><strong>Pain / Cramps:</strong> ${data.pain}</p>
      `;
    }

    // ----------- PCOS / PCOD Risk -----------
    let riskScore = 0;
    if (data.regularity === 'irregular') riskScore += 2;
    if (data.flow === 'heavy') riskScore += 1;
    if (data.pain === 'severe') riskScore += 1;
    if (data.symptoms.some(s => s !== 'none')) riskScore += 1;
    if (data.familyHistory === 'yes') riskScore += 1;

    let riskLevel = '';
    let riskClass = '';
    if (riskScore >= 5) { riskLevel = 'High'; riskClass = 'risk-high'; }
    else if (riskScore >= 3) { riskLevel = 'Medium'; riskClass = 'risk-medium'; }
    else { riskLevel = 'Low'; riskClass = 'risk-low'; }

    if (pcodSymptomsDiv) {
      pcodSymptomsDiv.innerHTML = `
        <p><strong>Symptoms:</strong> ${data.symptoms.length ? data.symptoms.join(", ") : "None"}</p>
        <p><strong>Family History:</strong> ${data.familyHistory}</p>
        <p><strong>PCOS / PCOD Risk:</strong> <span class="${riskClass}">${riskLevel}</span></p>
      `;
    }

    // ----------- Charts -----------
    if (cycleChartCanvas) {
      createChart(cycleChartCanvas, 'bar',
        ['1-3','4-6','7-10','11-15'],
        [
          data.periodDuration==='1-3'?1:0,
          data.periodDuration==='4-6'?1:0,
          data.periodDuration==='7-10'?1:0,
          data.periodDuration==='11-15'?1:0
        ],
        ['#a53860']
      );
    }

    if (flowChartCanvas) {
      createChart(flowChartCanvas, 'doughnut',
        ['Light','Medium','Heavy'],
        [data.flow==='light'?1:0, data.flow==='medium'?1:0, data.flow==='heavy'?1:0],
        ['#d18ba6','#f4c2c2','#a53860']
      );
    }

    if (painChartCanvas) {
      createChart(painChartCanvas, 'pie',
        ['None','Mild','Severe'],
        [data.pain==='none'?1:0, data.pain==='mild'?1:0, data.pain==='severe'?1:0],
        ['#5cb85c','#f0ad4e','#d9534f']
      );
    }

    if (riskChartCanvas) {
      const riskPercent = Math.min(riskScore*20,100);
      createChart(riskChartCanvas, 'doughnut',
        ['Risk','Remaining'],
        [riskPercent, 100-riskPercent],
        ['#d9534f','#e0e0e0']
      );
    }

    if (symptomsChartCanvas) {
      const symptoms = data.symptoms.includes('none') ? [] : data.symptoms;
      if (symptoms.length>0) {
        createChart(symptomsChartCanvas, 'bar', symptoms, symptoms.map(()=>1), ['#a53860']);
      } else {
        symptomsChartCanvas.style.display = "none";
      }
    }

    // ----------- Insights -----------
    if (insightsDiv) {
      let insightText = '';
      if (data.flow==='heavy') insightText+='<p>Consider tracking iron levels due to heavy flow.</p>';
      if (data.pain==='severe') insightText+='<p>Severe cramps might need medical consultation.</p>';
      if (data.regularity==='irregular') insightText+='<p>Irregular cycles may indicate hormonal imbalance.</p>';
      if (data.symptoms.includes('weightgain')) insightText+='<p>Monitor diet and exercise due to weight gain symptoms.</p>';
      if (data.familyHistory==='yes') insightText+='<p>Family history indicates higher risk for PCOS/PCOD.</p>';
      if (!insightText) insightText = '<p>Your menstrual health looks normal. Keep tracking regularly.</p>';
      insightsDiv.innerHTML = insightText;
    }
  }

});
// Elements
const detectBtn = document.getElementById("detectBtn");
const modal = document.getElementById("questionnaireModal");
const closeModal = document.getElementById("closeModal");
const form = document.getElementById("questionnaireForm");

// Open questionnaire modal when Detect button is clicked
detectBtn.addEventListener("click", (e) => {
  e.preventDefault(); // prevent default <a> redirect
  modal.style.display = "flex"; // show modal
});

// Close modal
closeModal.addEventListener("click", () => {
  modal.style.display = "none";
});

// Close if clicked outside
window.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.style.display = "none";
  }
});

// Handle form submit
form.addEventListener("submit", (e) => {
  e.preventDefault();

  // Collect all answers
  const formData = new FormData(form);
  let answers = {};
  formData.forEach((val, key) => {
    if (answers[key]) {
      if (!Array.isArray(answers[key])) answers[key] = [answers[key]];
      answers[key].push(val);
    } else {
      answers[key] = val;
    }
  });

  // Save answers so dashboard can use them
  localStorage.setItem("pcosData", JSON.stringify(answers));

  // Redirect to dashboard
  window.location.href = "dashboard.html";
});
window.addEventListener("DOMContentLoaded", () => {
  let data = JSON.parse(localStorage.getItem("pcosData")) || {};

  console.log("User Data:", data);

  // Example: Update insights dynamically
  if (data.regularity === "irregular") {
    document.querySelector(".result-text").innerHTML =
      "Cycle Regularity: <span class='risk-medium'>Irregular</span>";
  }

  // Example: Use your existing diet recommendation function
  let dietList = document.getElementById("dietList");
  let dietSuggestions = generateDietRecommendations(data);

  dietList.innerHTML = "";
  dietSuggestions.forEach(item => {
    let li = document.createElement("li");
    li.textContent = item;
    dietList.appendChild(li);
  });
});
