

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");
const rememberMe = document.getElementById("rememberMe");
// Remember saved email
const savedEmail = localStorage.getItem("grillmasterEmail");
if (savedEmail) {
    emailInput.value = savedEmail;
    rememberMe.checked = true;
}
// Show and hide password
togglePassword.addEventListener("click", function () {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    togglePassword.innerHTML = isHidden
        ? '<i class="bi bi-eye-slash"></i>'
        : '<i class="bi bi-eye"></i>';
    togglePassword.setAttribute("aria-label",
        isHidden ? "Hide password" : "Show password");
});
// Login validation
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (email === "admin@grillmaster.com" && password === "Admin123") {
        loginMessage.style.color = "#a3e635";
        loginMessage.textContent = "Login successful! Redirecting...";
        if (rememberMe.checked) {
            localStorage.setItem("grillmasterEmail", email);
        } else {
            localStorage.removeItem("grillmasterEmail");
        }
        setTimeout(function () {
            window.location.href = "dashboard.html";
        }, 1000);
    } else {
        loginMessage.style.color = "#ff6b6b";
        loginMessage.textContent = "Invalid email or password!";
    }
});
// Forgot password
document.getElementById("forgotPassword").addEventListener("click", function (event) {
    event.preventDefault();
    alert("Please contact your system administrator.");
});
