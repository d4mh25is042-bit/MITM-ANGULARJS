const feedbackForm = document.getElementById("feedbackForm");
const reviewsList = document.getElementById("reviewsList");
const successMessage = document.getElementById("successMessage");

// Load logged-in user's information
async function loadUserDetails() {

    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) {
        alert("Please login first to submit feedback.");
        window.location.href = "login.html";
        return;
    }

    document.getElementById("userEmail").value =
        data.user.email || "";

    const userName =
        data.user.user_metadata?.full_name || "";

    document.getElementById("userName").value = userName;
}


// Display feedback from Supabase
async function displayReviews() {

    reviewsList.innerHTML = "<p>Loading reviews...</p>";

    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        reviewsList.innerHTML =
            '<p class="no-reviews">Please login to view your reviews.</p>';
        return;
    }

    const { data: reviews, error } = await supabaseClient
        .from("feedback")
        .select("*")
        .eq("user_id", userData.user.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error(error);
        reviewsList.innerHTML =
            '<p class="no-reviews">Unable to load reviews.</p>';
        return;
    }

    reviewsList.innerHTML = "";

    if (!reviews || reviews.length === 0) {
        reviewsList.innerHTML =
            '<p class="no-reviews">No reviews submitted yet.</p>';
        return;
    }

    reviews.forEach(function(review) {

        const card = document.createElement("div");
        card.className = "review-card";

        const name = document.createElement("h3");
        name.textContent = review.name;

        const destination = document.createElement("p");
        destination.textContent =
            "Destination: " + review.destination;

        const stars = document.createElement("div");
        stars.className = "review-stars";

        stars.textContent =
            "★".repeat(Number(review.rating)) +
            "☆".repeat(5 - Number(review.rating));

        const message = document.createElement("p");
        message.textContent = review.message;

        const date = document.createElement("p");
        date.textContent = "Date: " +
            (review.created_at
                ? new Date(review.created_at).toLocaleDateString()
                : "Not available");

        card.append(name, destination, stars, message, date);

        reviewsList.appendChild(card);

    });
}


// Submit feedback to Supabase
feedbackForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    successMessage.textContent = "";

    const selectedRating = document.querySelector(
        'input[name="rating"]:checked'
    );

    if (!selectedRating) {
        alert("Please select a star rating.");
        return;
    }

    const name = document.getElementById("userName").value.trim();
    const email = document.getElementById("userEmail").value.trim();
    const destination = document.getElementById("destination").value;
    const message = document.getElementById("reviewMessage").value.trim();

    if (!name || !email || !destination || !message) {
        alert("Please complete all fields.");
        return;
    }

    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    const submitButton = feedbackForm.querySelector("button");
    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    const review = {
        user_id: userData.user.id,
        name: name,
        email: email,
        destination: destination,
        rating: Number(selectedRating.value),
        message: message
    };

    const { error } = await supabaseClient
        .from("feedback")
        .insert([review]);

    submitButton.disabled = false;
    submitButton.textContent = "Submit Feedback";

    if (error) {
        console.error("Feedback error:", error);
        alert("Unable to submit feedback. Please check your database columns and permissions.");
        return;
    }

    successMessage.textContent =
        "Thank you! Your feedback has been submitted successfully.";

    feedbackForm.reset();

    await loadUserDetails();
    await displayReviews();

});


// Run when page loads
document.addEventListener("DOMContentLoaded", async function() {

    await loadUserDetails();
    await displayReviews();

}); 