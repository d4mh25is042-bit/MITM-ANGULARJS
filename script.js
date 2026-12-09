// =====================================
// TRIPIFY - SMART TRAVEL PLANNER
// SUPABASE INTEGRATION
// =====================================

window.tripDetails = null;

// =====================================
// STEP 1: GENERATE TRIP
// =====================================

function planTrip() {

    const startLocation = document.getElementById("startLocation").value.trim();
    const destination = document.getElementById("destination").value;
    const travelDate = document.getElementById("travelDate").value;
    const days = document.getElementById("days").value;
    const budget = document.getElementById("budget").value;
    const preference = document.getElementById("preference").value;
    const busType = document.getElementById("busType").value;

    if (
        !startLocation || !destination || !travelDate ||
        !days || !budget || !preference || !busType
    ) {
        alert("Please fill all trip details, including Bus Type.");
        return;
    }

    if (!Number.isInteger(Number(days)) || Number(days) < 1) {
        alert("Please enter a valid number of days.");
        return;
    }

    if (!Number.isFinite(Number(budget)) || Number(budget) <= 0) {
        alert("Please enter a valid total budget.");
        return;
    }

    const selectedDate = new Date(travelDate + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        alert("Please select a future travel date.");
        return;
    }

    window.tripDetails = {
        startLocation,
        destination,
        date: travelDate,
        days,
        budget,
        preference,
        busType
    };

    const result = document.getElementById("result");

    result.innerHTML = `
        <div class="result-card">
            <h3>Your Trip Plan ✈</h3>

            <p><strong>Starting Location:</strong>
            ${escapeHTML(startLocation)}</p>

            <p><strong>Destination:</strong>
            ${escapeHTML(destination)}</p>

            <p><strong>Travel Date:</strong>
            ${escapeHTML(travelDate)}</p>

            <p><strong>Duration:</strong>
            ${escapeHTML(days)} days</p>

            <p><strong>Total Budget:</strong>
            ₹${escapeHTML(budget)}</p>

            <p><strong>Travel Preference:</strong>
            ${escapeHTML(preference)}</p>

            <p><strong>Bus Type:</strong>
            ${escapeHTML(busType)}</p>

            <br>

            <button class="primary-button" onclick="showPayment()">
                Proceed to Payment
            </button>
        </div>
    `;

    document.getElementById("paymentSection").style.display = "none";
    document.getElementById("paymentMessage").textContent = "";

    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.checked = false;
    });
}


// =====================================
// STEP 2: SHOW PAYMENT SUMMARY
// =====================================

function showPayment() {

    if (!window.tripDetails) {
        alert("Please generate your trip first.");
        return;
    }

    const trip = window.tripDetails;

    document.getElementById("paymentDestination").textContent = trip.destination;
    document.getElementById("paymentDate").textContent = trip.date;
    document.getElementById("paymentDays").textContent = trip.days;
    document.getElementById("paymentBudget").textContent = trip.budget;
    document.getElementById("paymentBusType").textContent = trip.busType;

    document.getElementById("paymentSection").style.display = "block";
    document.getElementById("paymentMessage").textContent = "";
}


// =====================================
// STEP 3: CONFIRM BOOKING
// =====================================

async function confirmBooking() {

    if (!window.tripDetails) {
        alert("Please generate your trip first.");
        return;
    }

    const selectedPayment = document.querySelector(
        'input[name="payment"]:checked'
    );

    if (!selectedPayment) {
        alert("Please select a demo payment method.");
        return;
    }

    // Check Supabase connection
    if (typeof supabaseClient === "undefined") {
        alert("Supabase is not connected. Please check supabase.js.");
        return;
    }

    // Check login
    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        alert("Please sign in before confirming your booking.");
        return;
    }

    const trip = window.tripDetails;

    // Prepare booking data for Supabase
    const booking = {
        user_id: userData.user.id,
        start_location: trip.startLocation,
        destination: trip.destination,
        travel_date: trip.date,
        days: Number(trip.days),
        budget: Number(trip.budget),
        preference: trip.preference,
        bus_type: trip.busType,
        payment_method: selectedPayment.value,
        status: "Confirmed"
    };

    // Save booking in Supabase
    const { data, error } = await supabaseClient
        .from("bookings")
        .insert([booking])
        .select()
        .single();

    if (error) {
        console.error("Supabase booking error:", error);
        alert("Booking could not be saved: " + error.message);
        return;
    }

    // Display confirmation
    document.getElementById("paymentMessage").innerHTML =
        "<span style='color:green;'>Booking Confirmed Successfully! ✓</span>" +
        "<br>Booking ID: " + escapeHTML(data.id) +
        "<br>Bus Type: " + escapeHTML(trip.busType);

    // Prevent duplicate booking
    window.tripDetails = null;

    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.checked = false;
    });

    console.log("Booking saved successfully:", data);
}


// =====================================
// STEP 4: ESCAPE HTML
// =====================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}


// =====================================
// PAGE LOADED
// =====================================

document.addEventListener("DOMContentLoaded", function() {
    console.log("Tripify Smart Travel Planner Loaded Successfully!");
});  