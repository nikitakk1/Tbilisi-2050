
// Tbilisi 2050 — AI Smart City Dashboard

// ==========================================
// 1. ქალაქის საწყისი მონაცემები
// ==========================================

let cityData = {
    traffic: 64,
    air: 42,
    energy: 320,
    sensors: 1248
};

let energyHistory = [280, 310, 290, 340, 305, 350, 295, 320];

let currentScenario = "normal";
let previousScenario = "normal";

let districtData = [];
let selectedDistrict = "ვაკე";

let cityMap;
let markers;
let roadLayer;

const roadLoads = new Map();
const trafficModels = {};

function randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


// ==========================================
// 2. ქალაქის სცენარები
// ==========================================

const scenarios = {

    normal: {
        name: "ჩვეულებრივი დღე",
        traffic: [40, 68],
        air: [25, 70],
        energy: [270, 360],
        description: "ქალაქის მუშაობა ჩვეულებრივ პირობებში.",
        recommendation: "ქალაქის სისტემები მუშაობს სტანდარტულ რეჟიმში."
    },

    rush: {
        name: "პიკის საათი",
        traffic: [78, 96],
        air: [80, 145],
        energy: [350, 440],
        description: "დილისა და საღამოს პიკის საათების სიმულაცია.",
        recommendation: "პრიორიტეტი მიენიჭოს საზოგადოებრივ ტრანსპორტს."
    },

    night: {
        name: "ღამის რეჟიმი",
        traffic: [8, 28],
        air: [20, 55],
        energy: [210, 270],
        description: "შემცირებული მოძრაობა და ენერგიის მოთხოვნა.",
        recommendation: "შეფასდეს ქუჩის განათების ენერგოეფექტიანი რეჟიმი."
    },

    event: {
        name: "დიდი ღონისძიება",
        traffic: [68, 90],
        air: [50, 105],
        energy: [340, 430],
        description: "კონცერტის ან სპორტული ღონისძიების სიმულაცია.",
        recommendation: "შეფასდეს დამატებითი სატრანსპორტო მარშრუტების საჭიროება."
    },

    rain: {
        name: "ძლიერი წვიმა",
        traffic: [60, 88],
        air: [20, 80],
        energy: [320, 420],
        description: "ძლიერი წვიმის გავლენა ქალაქის ინფრასტრუქტურაზე.",
        recommendation: "გაძლიერდეს ინფრასტრუქტურის სენსორების მონიტორინგი."
    }
};


// ==========================================
// 3. თბილისის მონიტორინგის ზონები
// ==========================================

const districts = [
    { name: "ვაკე", coordinates: [41.70929, 44.76366] },
    { name: "საბურთალო", coordinates: [41.72473, 44.75173] },
    { name: "გლდანი", coordinates: [41.80269, 44.82915] },
    { name: "დიდუბე", coordinates: [41.75468, 44.77733] },
    { name: "ისანი", coordinates: [41.69060, 44.84508] },
    { name: "დიდი დიღომი", coordinates: [41.78844, 44.75283] },
    { name: "ნაძალადევი", coordinates: [41.74711, 44.82073] },
    { name: "ჩუღურეთი", coordinates: [41.71116, 44.79943] },
    { name: "მთაწმინდა", coordinates: [41.69636, 44.79385] },
    { name: "ვარკეთილი", coordinates: [41.69190, 44.87089] },
    { name: "ორთაჭალა", coordinates: [41.68204, 44.82626] }
];

function getTrafficStatus(value) {

    if (value < 40) {
        return {
            color: "#34d399",
            text: "დაბალი დატვირთვა"
        };
    }

    if (value < 70) {
        return {
            color: "#facc15",
            text: "საშუალო დატვირთვა"
        };
    }

    return {
        color: "#ef4444",
        text: "მაღალი დატვირთვა"
    };
}

function getAirStatus(value) {

    if (value <= 50) {
        return {
            color: "#34d399",
            text: "დაბალი დაბინძურება"
        };
    }

    if (value <= 100) {
        return {
            color: "#facc15",
            text: "საშუალო დაბინძურება"
        };
    }

    return {
        color: "#ef4444",
        text: "მაღალი დაბინძურება"
    };
}


// ==========================================
// 4. ქალაქის მონაცემების განახლება
// ==========================================

function simulateNextTraffic(current, scenario) {

    const [min, max] = scenario.traffic;
    const average = (min + max) / 2;

    const next =
        current * 0.72 +
        average * 0.28 +
        randomNumber(-5, 5);

    return Math.max(min, Math.min(max, Math.round(next)));
}

function updateDashboard() {

    const scenario = scenarios[currentScenario];

    if (previousScenario !== currentScenario) {

        cityData.traffic = randomNumber(...scenario.traffic);
        previousScenario = currentScenario;

    } else {

        cityData.traffic =
            simulateNextTraffic(cityData.traffic, scenario);
    }

    cityData.air = randomNumber(...scenario.air);
    cityData.energy = randomNumber(...scenario.energy);
    cityData.sensors = randomNumber(1100, 1300);

    energyHistory.push(cityData.energy);
    energyHistory.shift();

    renderDashboard();
}

function renderDashboard() {

    setText("traffic-value", cityData.traffic + "%");
    setText("air-value", cityData.air + " AQI");
    setText("energy-value", cityData.energy + " MW");
    setText("sensor-value", cityData.sensors.toLocaleString("en-US"));

    const airStatus = getAirStatus(cityData.air);

    const airElement = document.getElementById("air-status");

    if (airElement) {
        airElement.textContent = airStatus.text;
        airElement.style.color = airStatus.color;
    }

    drawEnergyChart();
    analyzeCity();
    updateMap();
    updateRoadTraffic();
    updateTrafficPrediction();
}


// ==========================================
// 5. ჭკვიანი შუქნიშანი
// ==========================================

let trafficRunning = false;
let trafficTimer;
let currentPhase = 0;

const phases = ["red", "green", "yellow"];

function changeTrafficLight() {

    if (!trafficRunning) return;

    document.querySelectorAll(".light").forEach(light => {
        light.classList.remove("active");
    });

    const phase = phases[currentPhase];

    document.getElementById(phase + "-light")
        ?.classList.add("active");

    let duration;

    if (phase === "red") {

        duration = 4000;

        setText("traffic-status", "მოძრაობა შეჩერებულია");
    }

    if (phase === "green") {

        duration = cityData.traffic > 70 ? 8000 : 5000;

        setText(
            "traffic-status",
            "მოძრაობა დაშვებულია — " + duration / 1000 + " წამი"
        );
    }

    if (phase === "yellow") {

        duration = 2000;

        setText("traffic-status", "მოემზადეთ გაჩერებისთვის");
    }

    currentPhase = (currentPhase + 1) % phases.length;

    trafficTimer = setTimeout(changeTrafficLight, duration);
}

function toggleTrafficLight() {

    const button = document.getElementById("start-traffic");

    if (!trafficRunning) {

        trafficRunning = true;
        currentPhase = 0;

        button.textContent = "სიმულაციის შეჩერება";

        changeTrafficLight();

    } else {

        trafficRunning = false;

        clearTimeout(trafficTimer);

        document.querySelectorAll(".light").forEach(light => {
            light.classList.remove("active");
        });

        setText("traffic-status", "სიმულაცია გამორთულია");

        button.textContent = "სიმულაციის დაწყება";
    }
}


// ==========================================
// 6. AI რეკომენდაციების სიმულაცია
// ==========================================

function analyzeCity() {

    const container = document.getElementById("ai-recommendations");

    if (!container) return;

    let recommendations = [
        "🤖 " + scenarios[currentScenario].recommendation
    ];

    if (cityData.traffic > 70) {

        recommendations.push(
            "🚦 მაღალი მოძრაობის დატვირთვა — შეფასდეს შუქნიშნების ოპტიმიზაცია."
        );

    } else {

        recommendations.push(
            "🚗 სატრანსპორტო მოძრაობა ნორმალურ სიმულაციურ რეჟიმშია."
        );
    }

    if (cityData.air > 100) {

        recommendations.push(
            "🌿 მაღალი დაბინძურება — საჭიროა დამატებითი გარემოს მონიტორინგი."
        );

    } else {

        recommendations.push(
            "🌿 დაბინძურების კრიტიკული სიგნალი არ დაფიქსირებულა სიმულაციაში."
        );
    }

    if (cityData.energy > 380) {

        recommendations.push(
            "⚡ ენერგიის მაღალი მოთხოვნა — შეფასდეს რესურსების გადანაწილება."
        );

    } else {

        recommendations.push(
            "⚡ ენერგიის მოთხოვნა მოდელის ნორმალურ დიაპაზონშია."
        );
    }

    container.replaceChildren();

    recommendations.forEach(recommendation => {

        const paragraph = document.createElement("p");
        paragraph.textContent = recommendation;

        container.appendChild(paragraph);
    });
}


// ==========================================
// 7. ენერგიის დინამიკური გრაფიკი
// ==========================================

function drawEnergyChart() {

    const canvas = document.getElementById("energy-chart");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    const scale = window.devicePixelRatio || 1;

    canvas.width = width * scale;
    canvas.height = height * scale;

    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const padding = 40;
    const chartWidth = width - padding - 12;
    const chartHeight = height - padding * 2;
    const maxValue = 500;

    ctx.clearRect(0, 0, width, height);

    ctx.font = "11px sans-serif";

    // გრაფიკის ბადე

    for (let i = 0; i <= 5; i++) {

        const y = padding + chartHeight / 5 * i;

        ctx.beginPath();
        ctx.strokeStyle = "#20344c";

        ctx.moveTo(padding, y);
        ctx.lineTo(width - 12, y);
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.fillText(maxValue - i * 100, 5, y + 4);
    }

    ctx.fillText("MW", 5, 15);

    // ენერგიის მონაცემების ხაზი

    ctx.beginPath();
    ctx.strokeStyle = "#3dd9e8";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";

    energyHistory.forEach((value, index) => {

        const x = padding +
            chartWidth / (energyHistory.length - 1) * index;

        const y = padding + chartHeight -
            value / maxValue * chartHeight;

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.stroke();

    // მონაცემების წერტილები

    energyHistory.forEach((value, index) => {

        const x = padding +
            chartWidth / (energyHistory.length - 1) * index;

        const y = padding + chartHeight -
            value / maxValue * chartHeight;

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);

        ctx.fillStyle = "#3dd9e8";
        ctx.fill();

        ctx.fillStyle = "#94a3b8";
        ctx.fillText(index + 1, x - 3, height - 14);
    });
}


// ==========================================
// 8. თბილისის ინტერაქტიული რუკა
// ==========================================

function initializeCityMap() {

    const mapElement = document.getElementById("map");

    if (!mapElement) return;

    if (typeof L === "undefined") {

        mapElement.textContent =
            "რუკის ჩასატვირთად საჭიროა ინტერნეტკავშირი.";

        return;
    }

    const tbilisiBounds = L.latLngBounds(
        [41.660, 44.700],
        [41.830, 44.920]
    );

    cityMap = L.map("map", {

        maxBounds: tbilisiBounds,
        maxBoundsViscosity: 1.0,
        minZoom: 11.5,
        maxZoom: 17,
        zoomSnap: 0.5,
        zoomDelta: 0.5

    }).setView([41.735, 44.795], 12);

    cityMap.attributionControl.setPrefix(false);

    L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    ).addTo(cityMap);

    markers = L.layerGroup().addTo(cityMap);

    cityMap.fitBounds(
        districts.map(district => district.coordinates),
        {
            padding: [50, 50],
            maxZoom: 12
        }
    );

    initializeRoadTraffic();
}

function updateMap() {

    if (markers) {
        markers.clearLayers();
    }

    districtData = [];

    districts.forEach(district => {

        const traffic = Math.min(
            100,
            Math.max(0, cityData.traffic + randomNumber(-35, 30))
        );

        const air = Math.max(
            0,
            cityData.air + randomNumber(-15, 15)
        );

        const status = getTrafficStatus(traffic);

        districtData.push({
            name: district.name,
            traffic: traffic,
            air: air,
            status: status.text,
            color: status.color
        });

        if (!markers) return;

        const marker = L.circleMarker(
            district.coordinates,
            {
                radius: 11,
                color: status.color,
                fillColor: status.color,
                fillOpacity: 0.7,
                weight: 3
            }
        ).addTo(markers);

        marker.bindTooltip(
            district.name + " · " + traffic + "%",
            {
                permanent: window.innerWidth > 800,
                direction: "auto",
                offset: [10, 0]
            }
        );

        marker.bindPopup(`
            <strong>${district.name}</strong><br>
            მოძრაობის დატვირთვა: ${traffic}%<br>
            ჰაერის ხარისხი: ${air} AQI<br>
            მდგომარეობა: ${status.text}<br>
            <small>სიმულაციური მონაცემები</small>
        `);

        marker.on("click", function () {

            selectedDistrict = district.name;

            renderDistrictAnalysis();
        });
    });

    renderDistrictAnalysis();
}


// ==========================================
// 9. გზებზე საცობების სიმულაცია
// ==========================================

function getStreetName(feature) {

    return feature.properties?.["name:ka"] ||
           feature.properties?.name ||
           feature.properties?.["@id"] ||
           "უსახელო გზა";
}

function getRoadLoad(feature) {

    const name = getStreetName(feature);

    if (!roadLoads.has(name)) {

        const traffic = Math.min(
            100,
            Math.max(0, cityData.traffic + randomNumber(-40, 35))
        );

        roadLoads.set(name, traffic);
    }

    return roadLoads.get(name);
}

function roadStyle(feature) {

    return {
        color: getTrafficStatus(getRoadLoad(feature)).color,
        weight: 3,
        opacity: 0.85,
        lineCap: "round",
        lineJoin: "round"
    };
}

function roadTooltip(feature) {

    const content = document.createElement("span");

    content.textContent =
        getStreetName(feature) +
        " — " +
        getRoadLoad(feature) +
        "% დატვირთვა (სიმულაცია)";

    return content;
}

async function initializeRoadTraffic() {

    try {

        const response = await fetch("roads.geojson");

        if (!response.ok) {
            throw new Error("გზების მონაცემები ვერ ჩაიტვირთა");
        }

        const roads = await response.json();

        cityMap.createPane("roadTraffic");

        cityMap.getPane("roadTraffic").style.zIndex = 390;

        roadLayer = L.geoJSON(roads, {

            pane: "roadTraffic",

            filter: feature =>
                feature.geometry &&
                ["LineString", "MultiLineString"]
                    .includes(feature.geometry.type),

            style: roadStyle,

            onEachFeature: function (feature, layer) {

                layer.bindTooltip(roadTooltip(feature));
            }

        }).addTo(cityMap);

    } catch (error) {

        console.error("Road Traffic:", error);

        const message = document.createElement("p");

        message.textContent =
            "გზების მონაცემები ვერ ჩაიტვირთა. შეამოწმეთ roads.geojson ფაილი.";

        document.getElementById("map")?.after(message);
    }
}

function updateRoadTraffic() {

    roadLoads.clear();

    if (!roadLayer) return;

    roadLayer.eachLayer(layer => {

        layer.setStyle(roadStyle(layer.feature));

        layer.setTooltipContent(
            roadTooltip(layer.feature)
        );
    });
}


// ==========================================
// 10. უბნების დეტალური ანალიზი
// ==========================================

function renderDistrictAnalysis() {

    const select = document.getElementById("district-select");

    if (!select || districtData.length === 0) return;

    if (select.options.length === 0) {

        districtData.forEach(district => {

            const option = document.createElement("option");

            option.value = district.name;
            option.textContent = district.name;

            select.appendChild(option);
        });
    }

    select.value = selectedDistrict;

    const district = districtData.find(
        item => item.name === selectedDistrict
    );

    if (!district) return;

    setText("district-traffic", district.traffic + "%");
    setText("district-status", district.status);
    setText("district-air", district.air + " AQI");

    const trafficElement =
        document.getElementById("district-traffic");

    if (trafficElement) {
        trafficElement.style.color = district.color;
    }

    const airStatus = getAirStatus(district.air);

    setText("district-air-status", airStatus.text);

    const airElement = document.getElementById("district-air");

    if (airElement) {
        airElement.style.color = airStatus.color;
    }

    const difference = district.traffic - cityData.traffic;

    setText(
        "district-difference",
        (difference > 0 ? "+" : "") + difference
    );

    let recommendation = district.name + ": ";

    if (district.traffic >= 70) {

        recommendation +=
            "მაღალი დატვირთვა. შეფასდეს შუქნიშნების რეჟიმისა და სატრანსპორტო მარშრუტების ოპტიმიზაცია.";

    } else if (district.traffic >= 40) {

        recommendation +=
            "საშუალო დატვირთვა. გაგრძელდეს მოძრაობის მონიტორინგი.";

    } else {

        recommendation +=
            "დაბალი დატვირთვა. მოძრაობა ნორმალურ სიმულაციურ რეჟიმშია.";
    }

    if (district.air > 100) {

        recommendation +=
            " საჭიროა ჰაერის დაბინძურების დამატებითი მონიტორინგი.";
    }

    setText("district-recommendation", recommendation);
}


// ==========================================
// 11. Machine Learning — Linear Regression
// ==========================================

function trainTrafficModel() {

    const scenario = scenarios[currentScenario];

    const samples = [];

    // 80 სინთეზური მონაცემის გენერირება

    for (let i = 0; i < 80; i++) {

        const current = randomNumber(...scenario.traffic);
        const next = simulateNextTraffic(current, scenario);

        samples.push({
            x: current,
            y: next
        });
    }

    const trainingData = samples.slice(0, 60);
    const testData = samples.slice(60);

    const meanX = trainingData.reduce(
        (sum, item) => sum + item.x, 0
    ) / trainingData.length;

    const meanY = trainingData.reduce(
        (sum, item) => sum + item.y, 0
    ) / trainingData.length;

    let numerator = 0;
    let denominator = 0;

    trainingData.forEach(item => {

        numerator +=
            (item.x - meanX) * (item.y - meanY);

        denominator += Math.pow(item.x - meanX, 2);
    });

    const slope = denominator === 0
        ? 0
        : numerator / denominator;

    const intercept = meanY - slope * meanX;

    function predict(value) {

        return Math.max(
            scenario.traffic[0],
            Math.min(
                scenario.traffic[1],
                Math.round(slope * value + intercept)
            )
        );
    }

    const mae = testData.reduce((sum, item) => {

        return sum + Math.abs(item.y - predict(item.x));

    }, 0) / testData.length;

    trafficModels[currentScenario] = {
        slope,
        intercept,
        predict,
        mae
    };
}

function updateTrafficPrediction() {

    if (!trafficModels[currentScenario]) {
        trainTrafficModel();
    }

    const model = trafficModels[currentScenario];

    const current = cityData.traffic;

    const predicted = model.predict(current);

    setText("ml-current", current + "%");
    setText("ml-prediction", predicted + "%");
    setText("ml-mae", model.mae.toFixed(2));

    const currentBar =
        document.getElementById("ml-current-bar");

    const predictionBar =
        document.getElementById("ml-prediction-bar");

    if (currentBar) {
        currentBar.style.width = current + "%";
    }

    if (predictionBar) {
        predictionBar.style.width = predicted + "%";
    }

    const difference = predicted - current;

    let message;

    if (difference > 2) {

        message =
            "მოდელი მოძრაობის დატვირთვის ზრდას პროგნოზირებს.";

    } else if (difference < -2) {

        message =
            "მოდელი მოძრაობის დატვირთვის შემცირებას პროგნოზირებს.";

    } else {

        message =
            "მოდელის მიხედვით მოძრაობის დატვირთვა სტაბილური დარჩება.";
    }

    setText("ml-insight", message);
}


// ==========================================
// 12. AI-მდე და AI-ის შემდეგ შედარება
// ==========================================

function generateTrafficDemand() {

    const demand = [];

    for (let minute = 0; minute < 30; minute++) {

        const total = Math.max(
            0,
            Math.round(
                10 + cityData.traffic * 0.18 +
                randomNumber(-2, 2)
            )
        );

        let share;

        if (minute < 10) {
            share = 0.75;
        } else if (minute < 20) {
            share = 0.40;
        } else {
            share = 0.65;
        }

        const directionA = Math.round(total * share);

        demand.push({
            a: directionA,
            b: total - directionA
        });
    }

    return demand;
}

function simulateIntersection(demand, useAI, forecast) {

    let queueA = 0;
    let queueB = 0;

    let totalQueue = 0;
    let totalServed = 0;

    const capacity = 24;

    demand.forEach(arrivals => {

        queueA += arrivals.a;
        queueB += arrivals.b;

        let greenA = 12;
        let greenB = 12;

        if (useAI) {

            const predictedDemand = 10 + forecast * 0.18;

            const incoming = arrivals.a + arrivals.b;

            const share = incoming > 0
                ? arrivals.a / incoming
                : 0.5;

            const priorityA =
                queueA + predictedDemand * share;

            const priorityB =
                queueB + predictedDemand * (1 - share);

            const totalPriority = priorityA + priorityB;

            let ratio = totalPriority > 0
                ? priorityA / totalPriority
                : 0.5;

            ratio = Math.max(0.25, Math.min(0.75, ratio));

            greenA = Math.round(capacity * ratio);

            greenB = capacity - greenA;
        }

        const servedA = Math.min(queueA, greenA);
        const servedB = Math.min(queueB, greenB);

        queueA -= servedA;
        queueB -= servedB;

        totalServed += servedA + servedB;
        totalQueue += queueA + queueB;
    });

    return {
        averageQueue: totalQueue / demand.length,
        remainingQueue: queueA + queueB,
        servedVehicles: totalServed
    };
}

function createComparisonCard(title, before, after, decimals) {

    const maximum = Math.max(before, after, 1);

    return `
        <div class="comparison-card">

            <h3>${title}</h3>

            <div class="comparison-row">

                <div class="comparison-value">
                    <span>ტრადიციული</span>
                    <strong>${before.toFixed(decimals)}</strong>
                </div>

                <div class="comparison-track">
                    <div class="comparison-bar before-color"
                        style="width: ${before / maximum * 100}%">
                    </div>
                </div>

            </div>

            <div class="comparison-row">

                <div class="comparison-value">
                    <span>AI მხარდაჭერით</span>
                    <strong>${after.toFixed(decimals)}</strong>
                </div>

                <div class="comparison-track">
                    <div class="comparison-bar after-color"
                        style="width: ${after / maximum * 100}%">
                    </div>
                </div>

            </div>

        </div>
    `;
}

function runAIComparison() {

    const results = document.getElementById("comparison-results");

    if (!results) return;

    if (!trafficModels[currentScenario]) {
        trainTrafficModel();
    }

    const model = trafficModels[currentScenario];

    const forecast = model.predict(cityData.traffic);

    // ორივე მოდელისთვის ერთი მონაცემები

    const demand = generateTrafficDemand();

    const before = simulateIntersection(
        demand, false, forecast
    );

    const after = simulateIntersection(
        demand, true, forecast
    );

    results.innerHTML =

        createComparisonCard(
            "საშუალო რიგი (ავტომობილი)",
            before.averageQueue,
            after.averageQueue,
            1
        ) +

        createComparisonCard(
            "დარჩენილი მანქანები",
            before.remainingQueue,
            after.remainingQueue,
            0
        ) +

        createComparisonCard(
            "გატარებული მანქანები",
            before.servedVehicles,
            after.servedVehicles,
            0
        );

    let summary;

    if (before.averageQueue === 0) {

        summary =
            "ტრადიციულ რეჟიმში რიგი არ წარმოიქმნა. ამ პირობებში გაუმჯობესების საჭიროება მცირეა.";

    } else {

        const change =
            (before.averageQueue - after.averageQueue)
            / before.averageQueue * 100;

        if (change > 0) {

            summary =
                "AI მხარდაჭერით საშუალო რიგი შემცირდა " +
                change.toFixed(1) + "%-ით.";

        } else if (change < 0) {

            summary =
                "AI მხარდაჭერით საშუალო რიგი გაიზარდა " +
                Math.abs(change).toFixed(1) + "%-ით.";

        } else {

            summary =
                "ორივე მართვის სისტემამ ერთნაირი შედეგი აჩვენა.";
        }
    }

    const difference =
        after.servedVehicles - before.servedVehicles;

    summary +=
        " გატარებული მანქანების რაოდენობის სხვაობა: " +
        (difference > 0 ? "+" : "") +
        difference + ".";

    setText("comparison-summary-text", summary);

    setText(
        "comparison-context",
        "სცენარი: " + scenarios[currentScenario].name +
        " | საწყისი დატვირთვა: " + cityData.traffic +
        "% | ხანგრძლივობა: 30 სიმულაციური წუთი"
    );
}


// ==========================================
// 13. ავტომატური მონიტორინგი
// ==========================================

let monitoringTimer = null;

function toggleAutoMonitoring() {

    const button = document.getElementById("auto-btn");

    if (monitoringTimer === null) {

        updateDashboard();

        monitoringTimer = setInterval(
            updateDashboard,
            10000
        );

        button.textContent = "■ რეჟიმის შეჩერება";

        button.classList.add("active");

        button.setAttribute("aria-pressed", "true");

    } else {

        clearInterval(monitoringTimer);

        monitoringTimer = null;

        button.textContent = "▶ ავტომატური რეჟიმი";

        button.classList.remove("active");

        button.setAttribute("aria-pressed", "false");
    }
}


// ==========================================
// 14. ღილაკებისა და სისტემის ამუშავება
// ==========================================

function initializeDashboard() {

    document.getElementById("update-btn")
        ?.addEventListener("click", updateDashboard);

    document.getElementById("auto-btn")
        ?.addEventListener("click", toggleAutoMonitoring);

    document.getElementById("start-traffic")
        ?.addEventListener("click", toggleTrafficLight);

    document.getElementById("analyze-btn")
        ?.addEventListener("click", analyzeCity);

    document.getElementById("run-comparison")
        ?.addEventListener("click", runAIComparison);

    document.getElementById("ml-train-btn")
        ?.addEventListener("click", function () {

            trainTrafficModel();

            updateTrafficPrediction();
        });

    document.getElementById("district-select")
        ?.addEventListener("change", function () {

            selectedDistrict = this.value;

            renderDistrictAnalysis();
        });


    // ქალაქის სცენარების შეცვლა

    document.querySelectorAll(".scenario-btn")
        .forEach(button => {

            button.addEventListener("click", function () {

                const scenario = this.dataset.scenario;

                if (!scenarios[scenario]) return;

                document.querySelectorAll(".scenario-btn")
                    .forEach(btn => {

                        btn.classList.remove("active");

                        btn.setAttribute("aria-pressed", "false");
                    });

                this.classList.add("active");

                this.setAttribute("aria-pressed", "true");

                currentScenario = scenario;

                setText(
                    "scenario-description",
                    scenarios[currentScenario].description
                );

                updateDashboard();
            });
        });


    // გვერდითი მენიუ

    document.querySelectorAll(".sidebar nav a")
        .forEach(link => {

            link.addEventListener("click", function () {

                document.querySelectorAll(".sidebar nav a")
                    .forEach(item => {

                        item.classList.remove("active");
                    });

                this.classList.add("active");
            });
        });

    window.addEventListener("resize", drawEnergyChart);

    initializeCityMap();

    renderDashboard();

    runAIComparison();
}


// Dashboard-ის გაშვება

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeDashboard
    );

} else {

    initializeDashboard();
}
