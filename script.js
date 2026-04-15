const API_KEY = "89a19f545d650c7f4307909b9845bca7"; // OpenWeatherMap

async function getRainfall() {
    let city = document.getElementById("city").value;

    let url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}`;

    let response = await fetch(url);
    let data = await response.json();

    let rain = 0;

    // Extract rainfall data
    data.list.forEach(item => {
        if (item.rain) {
            rain += item.rain["3h"] || 0;
        }
    });

    // Convert mm → meters
    rain = rain / 1000;

    // Simulate seasonal distribution
    let summer = rain * 0.2;
    let monsoon = rain * 0.6;
    let winter = rain * 0.2;

    calculate(summer, monsoon, winter);
}

function calculate(summer, monsoon, winter) {
    let people = document.getElementById("people").value;
    let usage = document.getElementById("usage").value;
    let area = document.getElementById("area").value;

    let runoff = 0.8;

    let dailyDemand = people * usage;
    let yearlyDemand = dailyDemand * 365;

    let harvestSummer = area * summer * runoff * 1000;
    let harvestMonsoon = area * monsoon * runoff * 1000;
    let harvestWinter = area * winter * runoff * 1000;

    let totalHarvest = harvestSummer + harvestMonsoon + harvestWinter;

    // Optimization
    let tanks = [1000, 2000, 3000];
    let bestTank = tanks[0];
    let minDiff = Infinity;

    tanks.forEach(t => {
        let diff = Math.abs(totalHarvest - t * 365);
        if (diff < minDiff) {
            minDiff = diff;
            bestTank = t;
        }
    });

    // Recommendation
    let recommendation = totalHarvest > yearlyDemand
        ? "✅ Sufficient rainwater. Use storage + overflow."
        : "⚠️ Insufficient. Add external supply.";

    // Graph
    drawGraph(harvestSummer, harvestMonsoon, harvestWinter);

    // Output
    document.getElementById("result").innerHTML = `
        <h2>Results</h2>
        Total Harvest: ${totalHarvest.toFixed(0)} L <br>
        Yearly Demand: ${yearlyDemand} L <br>
        Recommended Tank: ${bestTank} L <br><br>
        <b>${recommendation}</b>
    `;
}

function drawGraph(summer, monsoon, winter) {
    const ctx = document.getElementById('chart');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Summer', 'Monsoon', 'Winter'],
            datasets: [{
                label: 'Water Harvested (L)',
                data: [summer, monsoon, winter]
            }]
        }
    });
}