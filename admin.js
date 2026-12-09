// ==========================================
// TRIPIFY ADMIN DASHBOARD - SUPABASE
// ==========================================

// 1. ADMIN LOGIN

document.getElementById("adminLoginForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value;
    const message = document.getElementById("loginMessage");
    const button = this.querySelector("button");

    button.disabled = true;
    button.textContent = "Checking...";

    message.style.color = "#176b87";
    message.textContent = "Verifying admin account...";

    try {

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) throw error;

        const role = data.user.app_metadata?.role;

        if (role !== "admin") {

            await supabaseClient.auth.signOut();

            throw new Error(
                "This account does not have admin permission."
            );
        }

        message.textContent = "";
        showDashboard();

    } catch (error) {

        message.style.color = "red";
        message.textContent = error.message;

    } finally {

        button.disabled = false;
        button.textContent = "Login to Dashboard";

    }

});


// 2. SHOW DASHBOARD

function showDashboard() {

    document.getElementById("loginBox").style.display = "none";
    document.getElementById("dashboard").style.display = "block";

    loadBookings();
    loadFeedback();
    loadContactMessages();

}


// 3. LOAD BOOKINGS FROM SUPABASE

async function loadBookings() {

    const table = document.getElementById("bookingTable");
    const emptyMessage = document.getElementById("emptyMessage");

    table.innerHTML = "";

    emptyMessage.textContent = "Loading bookings...";
    emptyMessage.style.display = "block";

    const { data: bookings, error } = await supabaseClient
        .from("bookings")
        .select("*")
        .order("booking_date", { ascending: false });

    if (error) {

        console.error("Booking error:", error);

        emptyMessage.textContent =
            "Unable to load bookings: " + error.message;

        return;
    }

    document.getElementById("totalBookings").textContent =
        bookings.length;

    document.getElementById("confirmedBookings").textContent =
        bookings.filter(b => b.status === "Confirmed").length;

    const destinations = new Set(
        bookings.map(b => b.destination).filter(Boolean)
    );

    document.getElementById("totalDestinations").textContent =
        destinations.size;

    if (bookings.length === 0) {

        emptyMessage.textContent = "No bookings available.";
        return;

    }

    emptyMessage.style.display = "none";

    bookings.forEach(function(booking) {

        const row = document.createElement("tr");

        const values = [
            booking.id,
            booking.start_location,
            booking.destination,
            booking.travel_date,
            booking.days,
            booking.budget,
            booking.preference,
            booking.bus_type,
            booking.payment_method,
            booking.status
        ];

        values.forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);

        });

        // ACTION CELL

        const actionCell = document.createElement("td");

        // STATUS DROPDOWN

        const statusSelect = document.createElement("select");

        statusSelect.className = "status-select";

        const statuses = [
            "Confirmed",
            "Completed",
            "Cancelled"
        ];

        statuses.forEach(function(status) {

            const option = document.createElement("option");

            option.value = status;
            option.textContent = status;

            if (booking.status === status) {
                option.selected = true;
            }

            statusSelect.appendChild(option);

        });

        // UPDATE STATUS BUTTON

        const updateButton = document.createElement("button");

        updateButton.textContent = "Update Status";
        updateButton.className = "update-btn";
        updateButton.type = "button";

        updateButton.addEventListener("click", function() {

            updateBookingStatus(
                booking.id,
                statusSelect.value,
                updateButton
            );

        });

        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteBooking(booking.id);
        });

        actionCell.appendChild(statusSelect);
        actionCell.appendChild(updateButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        table.appendChild(row);

    });

}


// 4. UPDATE BOOKING STATUS

async function updateBookingStatus(bookingId, newStatus, button) {

    const allowedStatuses = [
        "Confirmed",
        "Completed",
        "Cancelled"
    ];

    if (!allowedStatuses.includes(newStatus)) {
        alert("Invalid booking status.");
        return;
    }

    button.disabled = true;
    button.textContent = "Updating...";

    const { error } = await supabaseClient
        .from("bookings")
        .update({
            status: newStatus
        })
        .eq("id", bookingId);

    if (error) {

        console.error("Status update error:", error);

        alert("Unable to update status: " + error.message);

        button.disabled = false;
        button.textContent = "Update Status";

        return;
    }

    alert("Booking status updated successfully!");

    loadBookings();

}


// 5. DELETE BOOKING

async function deleteBooking(bookingId) {

    const confirmed = confirm(
        "Are you sure you want to delete this booking?"
    );

    if (!confirmed) return;

    const { error } = await supabaseClient
        .from("bookings")
        .delete()
        .eq("id", bookingId);

    if (error) {

        console.error("Delete error:", error);

        alert("Unable to delete booking: " + error.message);

        return;
    }

    alert("Booking deleted successfully.");

    loadBookings();

}


// 6. LOAD CUSTOMER FEEDBACK

async function loadFeedback() {

    const table = document.getElementById("feedbackTable");
    const emptyMessage = document.getElementById("feedbackEmpty");

    table.innerHTML = "";

    emptyMessage.textContent = "Loading feedback...";
    emptyMessage.style.display = "block";

    const { data: feedback, error } = await supabaseClient
        .from("feedback")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {

        console.error("Feedback error:", error);

        emptyMessage.textContent =
            "Unable to load feedback: " + error.message;

        return;
    }

    if (!feedback || feedback.length === 0) {

        emptyMessage.textContent = "No feedback available.";
        return;

    }

    emptyMessage.style.display = "none";

    feedback.forEach(function(item) {

        const row = document.createElement("tr");

        const values = [
            item.name,
            item.email,
            item.destination,
            "⭐".repeat(Number(item.rating)),
            item.message,
            item.created_at
                ? new Date(item.created_at).toLocaleDateString()
                : ""
        ];

        values.forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);

        });

        table.appendChild(row);

    });

}


// 7. LOAD CONTACT MESSAGES

async function loadContactMessages() {

    const table =
        document.getElementById("contactMessagesTable");

    const emptyMessage =
        document.getElementById("contactMessagesEmpty");

    table.innerHTML = "";

    emptyMessage.textContent = "Loading contact messages...";
    emptyMessage.style.display = "block";

    const { data: messages, error } = await supabaseClient
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {

        console.error("Contact messages error:", error);

        emptyMessage.textContent =
            "Unable to load messages: " + error.message;

        return;
    }

    if (!messages || messages.length === 0) {

        emptyMessage.textContent =
            "No contact messages available.";

        return;

    }

    emptyMessage.style.display = "none";

    messages.forEach(function(item) {

        const row = document.createElement("tr");

        const values = [
            item.id,
            item.name,
            item.email,
            item.subject,
            item.message,
            item.created_at
                ? new Date(item.created_at).toLocaleString()
                : ""
        ];

        values.forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);

        });

        table.appendChild(row);

    });

}


// 8. ADMIN LOGOUT

async function adminLogout() {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Logout error: " + error.message);
        return;
    }

    document.getElementById("dashboard").style.display = "none";
    document.getElementById("loginBox").style.display = "block";

    document.getElementById("adminLoginForm").reset();

    document.getElementById("loginMessage").textContent = "";

}


// 9. CHECK EXISTING ADMIN SESSION

document.addEventListener("DOMContentLoaded", async function() {

    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) return;

    if (data.user.app_metadata?.role === "admin") {

        showDashboard();

    } else {

        await supabaseClient.auth.signOut();

    }

});  