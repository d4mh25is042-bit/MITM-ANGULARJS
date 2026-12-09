// =====================================
// TRIPIFY - LOGIN AND SIGN UP
// SUPABASE AUTHENTICATION
// =====================================

let isSignup = false;

// Switch between Login and Sign Up
document.getElementById("switchLink").addEventListener("click", function () {

isSignup = !isSignup;

document.getElementById("formTitle").textContent =
    isSignup ? "Create Account" : "Login";

document.getElementById("submitButton").textContent =
    isSignup ? "Sign Up" : "Login";

document.getElementById("name").style.display =
    isSignup ? "block" : "none";

document.getElementById("name").required = isSignup;

document.getElementById("switchText").textContent =
    isSignup ? "Already have an account?" : "Don't have an account?";

document.getElementById("switchLink").textContent =
    isSignup ? "Login" : "Sign Up";

document.getElementById("message").textContent = "";

});

// Handle Login and Registration
document.getElementById("authForm").addEventListener("submit", async function (event) {

event.preventDefault();

const name = document.getElementById("name").value.trim();
const email = document.getElementById("email").value.trim();
const password = document.getElementById("password").value;

const message = document.getElementById("message");
const button = document.getElementById("submitButton");

if (typeof supabaseClient === "undefined") {
    message.style.color = "red";
    message.textContent = "Supabase connection not found. Check supabase.js.";
    return;
}

button.disabled = true;
button.textContent = "Please wait...";

try {

    if (isSignup) {

        // Create new account
        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    full_name: name
                }
            }
        });

        if (error) throw error;

        message.style.color = "green";

        if (data.session) {
            message.textContent = "Account created successfully!";
            window.location.href = "index.html";
        } else {
            message.textContent =
                "Registration successful! Please check your email and confirm your account before logging in.";
        }

    } else {

        // Login existing account
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) throw error;

        message.style.color = "green";
        message.textContent = "Login successful!";

        window.location.href = "index.html";
    }

} catch (error) {

    message.style.color = "red";
    message.textContent = error.message;

} finally {

    button.disabled = false;
    button.textContent = isSignup ? "Sign Up" : "Login";

}

}); 