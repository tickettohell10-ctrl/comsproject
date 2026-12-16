
const API = "http://127.0.0.1:3000";

document.addEventListener("DOMContentLoaded", () => {

    // BIRTHDAY DROPDOWNS
    const month = document.getElementById("month");
    const day = document.getElementById("day");
    const year = document.getElementById("year");

    if (day) {
        day.innerHTML = '<option value="">Day</option>';

        for (let i = 1; i <= 31; i++) {
            day.innerHTML += `<option value="${i}">${i}</option>`;
        }
    }

    if (year) {
        year.innerHTML = '<option value="">Year</option>';

        for (let i = new Date().getFullYear(); i >= 1900; i--) {
            year.innerHTML += `<option value="${i}">${i}</option>`;
        }
    }

    // ACCOUNT REQUEST
    async function accountRequest(endpoint, username, password) {
        try {
            const response = await fetch(API + endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "Account request failed.");
                return;
            }

            sessionStorage.setItem("comsUsername", username);
            window.location.href = "home.html";

        } catch (error) {
            alert("Server offline! Start server.js first.");
        }
    }

    // SIGNUP
    const signup = document.getElementById("signupForm");

    if (signup) {
        signup.addEventListener("submit", async (event) => {
            event.preventDefault();

            const username = document.getElementById("username").value.trim();
            const password = document.getElementById("password").value;
            const confirm = document.getElementById("confirmPassword").value;

            if (password !== confirm) {
                alert("Passwords do not match!");
                return;
            }

            if (!month.value || !day.value || !year.value) {
                alert("Please select your birthday.");
                return;
            }

            if (!document.getElementById("terms").checked) {
                alert("Please accept the terms.");
                return;
            }

            await accountRequest("/api/register", username, password);
        });
    }

    // LOGIN
    window.login = async function () {
        const username = document.getElementById("loginUser").value.trim();
        const password = document.getElementById("loginPass").value;

        if (!username || !password) {
            alert("Enter your username and password.");
            return;
        }

        await accountRequest("/api/login", username, password);
    };

    console.log("COM'S REVIVAL loaded successfully!");
});
