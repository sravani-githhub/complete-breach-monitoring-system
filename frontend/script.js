// Configuration: Using a relative path so it always matches the server address
const API_URL = "/api/auth";

// --- UI Logic (Modal & Switching) ---

function openModal(formType) {
    const modal = document.getElementById("modal");
    if (modal) {
        modal.classList.remove("hidden");
        switchForm(formType);
    }
}

function closeModal() {
    const modal = document.getElementById("modal");
    if (modal) {
        modal.classList.add("hidden");
    }
}

function switchForm(formType) {
    const signupForm = document.getElementById("signupForm");
    const loginForm = document.getElementById("loginForm");

    if (formType === "signup") {
        signupForm.classList.remove("hidden");
        loginForm.classList.add("hidden");
    } else {
        signupForm.classList.add("hidden");
        loginForm.classList.remove("hidden");
    }
}

// Function to show/hide the mobile menu (Hamburger)
function toggleMenu() {
    const menu = document.getElementById("mobileMenu");
    if (menu) {
        menu.classList.toggle("hidden");
        menu.classList.toggle("active");
    }
}

// --- Combined UI State Management (Desktop & Mobile) ---

function checkLoginStatus() {
    const token = localStorage.getItem("token");
    const buttonContainer = document.getElementById("navAuthButtons");
    const mobileAuthLink = document.getElementById("mobileAuthLink");

    if (token && token !== "undefined") {
        // 1. Desktop View
        if (buttonContainer) {
            buttonContainer.innerHTML = `
                <button onclick="window.location.href='dashboard.html'" class="btn-dashboard">Go to Dashboard</button>
                <button onclick="logout()" class="btn-logout-alt" style="background: transparent; border: 1px solid white; color: white;">Logout</button>
            `;
        }
        // 2. Mobile Menu View
        if (mobileAuthLink) {
            mobileAuthLink.innerHTML = `<a href="dashboard.html">Dashboard</a>`;
        }
    } else {
        // 1. Desktop View
        if (buttonContainer) {
            buttonContainer.innerHTML = `
                <button onclick="openModal('signup')">Sign Up</button>
                <button onclick="openModal('login')">Login</button>
            `;
        }
        // 2. Mobile Menu View
        if (mobileAuthLink) {
            mobileAuthLink.innerHTML = `<a href="#" onclick="openModal('login')">Login</a>`;
        }
    }
}

// --- API Logic (Connecting to Backend) ---

async function signup() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    if (!name || !email || !password) {
        alert("Please fill all fields!");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            alert("Signup successful! Please login.");
            switchForm("login");
        } else {
            alert("Signup failed: " + (data.message || "Unknown error"));
        }
    } catch (error) {
        console.error("Signup error:", error);
        alert("Could not connect to the server.");
    }
}

async function login() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        alert("Please enter both email and password!");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem("token", data.token);
            
            closeModal();
            checkLoginStatus(); 
            
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 500); 
        } else {
            alert("Login failed: " + (data.message || "Invalid credentials"));
        }
    } catch (error) {
        console.error("Login error:", error);
    }
}

function logout() {
    localStorage.removeItem("token");
    window.location.href = "index.html"; 
}

// --- NEW: Global Click Listener for "Click Outside to Close" ---
window.onclick = function(event) {
    const modal = document.getElementById("modal");
    const mobileMenu = document.getElementById("mobileMenu");
    const menuIcon = document.querySelector(".menu-icon");

    // Close Modal if background is clicked
    if (event.target === modal) {
        closeModal();
    }
    
    // Close Mobile Menu if clicking outside
    if (mobileMenu && !mobileMenu.classList.contains("hidden")) {
        // If the click is not on the menu and not on the hamburger button, close it
        if (!mobileMenu.contains(event.target) && event.target !== menuIcon) {
            toggleMenu();
        }
    }
};

// --- INITIALIZE ---
document.addEventListener("DOMContentLoaded", checkLoginStatus);