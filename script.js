let chart;
let latestResult = null;

window.onload = () => {

    const form = document.getElementById("form");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const loading = document.getElementById("loading");
        const resultBox = document.getElementById("resultBox");

        // Show loading
        loading.classList.remove("hidden");
        resultBox.classList.add("hidden");

        const data = {
            age: document.getElementById("age").value,
            sleep_hours: document.getElementById("sleep").value,
            diet: document.getElementById("diet").value,
            activity_level: document.getElementById("activity").value,
            blood_pressure: document.getElementById("bp").value
        };

        try {
            const res = await fetch("http://127.0.0.1:5000/predict", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            const result = await res.json();
            latestResult = result;

            // Hide loading
            loading.classList.add("hidden");
            resultBox.classList.remove("hidden");

            // Display values
            document.getElementById("bioAge").innerText = result.biological_age || "N/A";
            document.getElementById("risks").innerText = result.health_risks_5_10_years || "N/A";

            // 🎯 SCORE
            let score = 100 - (result.biological_age - data.age) * 2;
            score = Math.max(0, Math.min(100, score));

            const scoreEl = document.getElementById("score");
            scoreEl.innerText = score;

            // Score color
            scoreEl.className =
                score > 75 ? "green" :
                score > 50 ? "yellow" : "red";

            // Score explanation
            const explain = document.getElementById("scoreExplain");

            if (score > 75) explain.innerText = "Excellent health condition 🔥";
            else if (score > 50) explain.innerText = "Moderate health, improve habits ⚡";
            else explain.innerText = "Health risk detected, act now ⚠️";

            // ✅ CLEAN RECOMMENDATIONS
            const recs = document.getElementById("recs");
            recs.innerHTML = "";

            if (result.personalized_recommendations) {
                result.personalized_recommendations.forEach(r => {
                    let li = document.createElement("li");
                    li.innerText = "✔ " + r;
                    recs.appendChild(li);
                });
            }

            // ✅ CLEAN WEEKLY PLAN
            const plan = document.getElementById("plan");
            plan.innerHTML = "";

            if (result.weekly_plan) {
                result.weekly_plan.forEach(d => {
                    let li = document.createElement("li");
                    li.innerText = "📅 " + d;
                    plan.appendChild(li);
                });
            }

            // ❌ DO NOT TOUCH (CHART SAFE)
            if (chart) chart.destroy();

            chart = new Chart(document.getElementById("chart"), {
                type: "radar",
                data: {
                    labels: ["Sleep", "Diet", "Activity", "BP", "Overall"],
                    datasets: [{
                        label: "Health Score",
                        data: [
                            data.sleep_hours * 10,
                            data.diet === "excellent" ? 90 : data.diet === "balanced" ? 70 : 40,
                            data.activity_level === "high" ? 90 : data.activity_level === "moderate" ? 70 : 40,
                            70,
                            score
                        ],
                        borderColor: "#00e5ff",
                        backgroundColor: "rgba(0,229,255,0.4)",
                        borderWidth: 3,
                        pointBackgroundColor: "#00e5ff",
                        pointBorderColor: "#ffffff",
                        pointRadius: 5
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            labels: {
                                color: "#ffffff"
                            }
                        }
                    },
                    scales: {
                        r: {
                            min: 0,
                            max: 100,
                            grid: {
                                color: "rgba(255,255,255,0.2)"
                            },
                            angleLines: {
                                color: "rgba(255,255,255,0.3)"
                            },
                            pointLabels: {
                                color: "#ffffff",
                                font: {
                                    size: 14,
                                    weight: "bold"
                                }
                            },
                            ticks: {
                                display: false
                            }
                        }
                    }
                }
            });

        } catch (err) {
            loading.classList.add("hidden");
            alert("Backend error 😭");
            console.error(err);
        }
    });
};


// 📄 DOWNLOAD REPORT
function downloadReport() {
    if (!latestResult) return alert("Run analysis first!");

    const content = `
Longevity AI Report

Biological Age: ${latestResult.biological_age}

Risk:
${latestResult.health_risks_5_10_years}

Recommendations:
${latestResult.personalized_recommendations.join("\n")}

Weekly Plan:
${latestResult.weekly_plan.join("\n")}
    `;

    const blob = new Blob([content], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "report.txt";
    link.click();
}