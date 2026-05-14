let map;
let score = 0;
let attempts = 0;
let currentIndex = 0;

const radius = 80; // circle size (meters)
const tolerance = 100; // match radius for fairness

let resultCircle = null;

const locations = [
    { name: "Sequoia Hall (E4)", lat: 34.2413, lng: -118.5282 },
    { name: "Library", lat: 34.2400, lng: -118.5295 },
    { name: "USU (Student Union)", lat: 34.2395, lng: -118.5275 },
    { name: "Campus Store", lat: 34.237378, lng: -118.528171 },
    { name: "Live Oak Hall", lat: 34.23877, lng: -118.52692 }
];

function initMap() {
    const csun = { lat: 34.2403, lng: -118.5287 };

    map = new google.maps.Map(document.getElementById("map"), {
        center: csun,
        zoom: 17, 
        disableDefaultUI: true,
        draggable: false,
        scrollwheel: false,
        disableDoubleClickZoom: true
    });

    updateQuestion();

    map.addListener("dblclick", function (event) {
        handleGuess(event.latLng);
    });

    document.getElementById("nextBtn").addEventListener("click", nextQuestion);
    document.getElementById("restartBtn").addEventListener("click", restartGame);

}

function handleGuess(clickedLocation) {
    if (attempts >= locations.length) return;

    const target = locations[currentIndex];

    // Remove old circle
    if (resultCircle) resultCircle.setMap(null);

    const distance = google.maps.geometry.spherical.computeDistanceBetween(
        clickedLocation,
        new google.maps.LatLng(target.lat, target.lng)
    );

    const correct = distance <= tolerance;

    // Show ONLY one circle 
    resultCircle = new google.maps.Circle({
        strokeColor: correct ? "green" : "red",
        fillColor: correct ? "green" : "red",
        fillOpacity: 0.35,
        map: map,
        center: clickedLocation, //EXACT click position
        radius: radius
    });

    attempts++;

    if (correct) {
        score++;
        document.getElementById("feedback").innerText = "Correct!";
    } else {
        document.getElementById("feedback").innerText = "Wrong!";
    }

    document.getElementById("score").innerText =
        `Score: ${score} / ${attempts}`;

    // Enable next button
    document.getElementById("nextBtn").disabled = false;

    // Disable further clicking until next
    google.maps.event.clearListeners(map, "dblclick");
}

function nextQuestion() {
    currentIndex++;

    if (currentIndex >= locations.length) {
        document.getElementById("status").innerText = "Game Over!";
        document.getElementById("feedback").innerText =
            `Final Score: ${score} / ${locations.length}`;
        document.getElementById("nextBtn").style.display = "none";
        document.getElementById("restartBtn").style.display = "inline-block";
        return;
    }

    // Clear circle
    if (resultCircle) resultCircle.setMap(null);

    document.getElementById("feedback").innerText = "";
    document.getElementById("nextBtn").disabled = true;

    updateQuestion();

    // Re-enable clicking
    map.addListener("dblclick", function (event) {
        handleGuess(event.latLng);
    });
}

function updateQuestion() {
    document.getElementById("status").innerText =
        "Find: " + locations[currentIndex].name;
}


function restartGame() {
    // Reset values
    score = 0;
    attempts = 0;
    currentIndex = 0;

    // Clear circle
    if (resultCircle) resultCircle.setMap(null);

    // Reset UI
    document.getElementById("score").innerText = "Score: 0 / 0";
    document.getElementById("feedback").innerText = "";
    document.getElementById("nextBtn").style.display = "inline-block";
    document.getElementById("nextBtn").disabled = true;
    document.getElementById("restartBtn").style.display = "none";

    updateQuestion();

    // Re-enable map clicks
    map.addListener("dblclick", function (event) {
        handleGuess(event.latLng);
    });
}