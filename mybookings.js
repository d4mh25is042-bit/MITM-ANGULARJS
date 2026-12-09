// =====================================
// TRIPIFY - SMART TRAVEL PLANNER
// MY BOOKINGS - SUPABASE INTEGRATION
// =====================================

// =====================================
// STEP 1: LOAD MY BOOKINGS
// =====================================

async function loadMyBookings() {

const bookingList = document.getElementById("bookingList");

if (!bookingList) {
    console.error("Booking list element not found.");
    return;
}

bookingList.innerHTML = "<p>Loading your bookings...</p>";

// Check Supabase connection
if (typeof supabaseClient === "undefined") {

    bookingList.innerHTML = `
        <div class="empty-message">
            <h2>Connection Error</h2>
            <p>Supabase connection not found.</p>
        </div>
    `;

    return;
}

try {

    // Get logged-in user
    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError) {
        throw userError;
    }

    // Check user login
    if (!userData.user) {

        bookingList.innerHTML = `
            <div class="empty-message">
                <h2>Please Login</h2>
                <p>Login to view your bookings.</p>

                <a href="login.html" class="button">
                    Login Now
                </a>
            </div>
        `;

        return;
    }


    // =====================================
    // STEP 2: FETCH BOOKINGS FROM SUPABASE
    // =====================================

    const { data: bookings, error } = await supabaseClient
        .from("bookings")
        .select("*")
        .eq("user_id", userData.user.id)
        .order("booking_date", { ascending: false });

    if (error) {
        throw error;
    }


    // =====================================
    // STEP 3: CHECK EMPTY BOOKINGS
    // =====================================

    if (!bookings || bookings.length === 0) {

        bookingList.innerHTML = `
            <div class="empty-message">
                <h2>No Bookings Found!</h2>

                <p>You have not booked any trips yet.</p>

                <a href="index.html#planner" class="button">
                    Plan Your Trip
                </a>
            </div>
        `;

        return;
    }


    // =====================================
    // STEP 4: DISPLAY BOOKINGS
    // =====================================

    bookingList.innerHTML = "";

    bookings.forEach(function(booking) {

        const card = document.createElement("div");
        card.className = "booking-card";


        // Booking Header
        const header = document.createElement("div");
        header.className = "booking-header";

        const title = document.createElement("h3");

        title.textContent =
            "Booking ID: " + booking.id;


        // Booking Status
        const status = document.createElement("span");

        status.className = "status";

        status.textContent =
            booking.status || "Confirmed";


        header.appendChild(title);
        header.appendChild(status);


        // Booking Details
        const details = document.createElement("div");

        details.className = "booking-details";


        // All Booking Fields
        const fields = [

            ["Starting Location", booking.start_location],

            ["Destination", booking.destination],

            ["Travel Date", booking.travel_date],

            ["Duration",
                booking.days
                    ? booking.days + " days"
                    : "N/A"
            ],

            ["Total Budget",
                booking.budget !== null &&
                booking.budget !== undefined
                    ? "₹" + booking.budget
                    : "N/A"
            ],

            ["Travel Preference", booking.preference],

            ["Bus Type", booking.bus_type],

            ["Payment Method", booking.payment_method],

            ["Booking Date",
                booking.booking_date
                    ? new Date(
                        booking.booking_date
                      ).toLocaleString()
                    : "N/A"
            ]

        ];


        // Create Details Paragraphs
        fields.forEach(function(field) {

            const paragraph = document.createElement("p");

            const label = document.createElement("strong");

            label.textContent = field[0] + ": ";

            paragraph.appendChild(label);

            paragraph.appendChild(
                document.createTextNode(field[1] || "N/A")
            );

            details.appendChild(paragraph);

        });


        card.appendChild(header);

        card.appendChild(details);

        bookingList.appendChild(card);

    });

}

catch (error) {

    console.error("My Bookings Error:", error);

    bookingList.innerHTML = `
        <div class="empty-message">

            <h2>Unable to Load Bookings</h2>

            <p></p>

            <button
                onclick="loadMyBookings()"
                class="button">
                Try Again
            </button>

        </div>
    `;

    bookingList.querySelector("p").textContent =
        error.message;

}

}

// =====================================
// STEP 5: PAGE LOADED
// =====================================

document.addEventListener("DOMContentLoaded", function() {

console.log(
    "Tripify My Bookings Loaded Successfully!"
);

loadMyBookings();

}); 