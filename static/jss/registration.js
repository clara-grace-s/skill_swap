document.addEventListener('DOMContentLoaded', () => {
    // Auto Update Footer Year
    const yearElement = document.getElementById("year");
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    const registrationForm = document.getElementById('registrationForm');
    const dobInput = document.getElementById('dob');
    const ageInput = document.getElementById('age'); 
    const regPassword = document.getElementById('password');
    const confirmPassword = document.getElementById('confirm_password');

    // Select error elements for the Login page
    const errorDiv = document.getElementById('errorMessage');
    const errorSpan = document.getElementById('errorText');

    /**
     * Helper: Calculates age and handles leap years/months accurately
     */
    const calculateAge = (birthdayValue) => {
        const birthDate = new Date(birthdayValue);
        if (isNaN(birthDate.getTime())) return null;
        
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    /**
     * UI Update: Updates the 'Age' field whenever Date of Birth changes
     */
    if (dobInput && ageInput) {
        dobInput.addEventListener('change', () => {
            const age = calculateAge(dobInput.value);
            ageInput.value = (age !== null) ? age : "";
        });
    }

    /**
     * Form Submission: Registration Logic
     */
    if (registrationForm) {
        registrationForm.addEventListener('submit', async function(e) {
            e.preventDefault(); 

            // 1. Client-side Validation
            const ageToValidate = calculateAge(dobInput.value);
            if (ageToValidate === null) {
                alert("Please select a valid Date of Birth.");
                dobInput.focus();
                return;
            }

            if (ageToValidate <= 10 || ageToValidate >= 100) {
                alert(`⚠️ Access Denied: Your age is ${ageToValidate}, which is outside the allowed range.`);
                dobInput.focus();
                return; 
            }

            if (regPassword.value !== confirmPassword.value) {
                alert("Warning: Passwords do not match!");
                confirmPassword.focus();
                return; 
            }

            // 2. Prepare Data and CSRF Token
            const formData = new FormData(this);
            const csrftoken = document.querySelector('[name=csrfmiddlewaretoken]')?.value || "";

            try {
                // 3. Send Fetch Request
                const response = await fetch(window.location.href, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'X-CSRFToken': csrftoken,
                        'X-Requested-With': 'XMLHttpRequest' // Essential for Django to return JSON
                    }
                });

                const data = await response.json();

                if (response.ok && data.status === 'success') {
                    alert("✅ " + data.message);
                    window.location.href = "/start-swapping/"; // Redirect to login page
                } else {
                    // Show specific error (e.g., "Email already exists")
                    alert("❌ " + (data.message || "Registration failed."));
                }
            } catch (error) {
                console.error('Registration Error:', error);
                alert("An error occurred connecting to the server. Please check your connection.");
            }
        });
    }

    /**
     * Form Submission: Login Logic
     */
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Clear previous error displays
            if (errorDiv) errorDiv.style.display = 'none';

            const formData = new FormData(this);
            const csrftoken = document.querySelector('[name=csrfmiddlewaretoken]')?.value || "";

            try {
                const response = await fetch(window.location.href, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'X-CSRFToken': csrftoken,
                        'X-Requested-With': 'XMLHttpRequest'
                    }
                });

                const data = await response.json();

                if (response.ok && data.status === 'success') {
                    localStorage.setItem("userLoggedIn", "true"); 
                    // Redirect to dashboard or the path provided by the server
                    window.location.href = data.redirect || "/dashboard/"; 
                } else {
                    // Use the dynamic error box on the login page if it exists
                    if (errorDiv && errorSpan) {
                        errorSpan.innerText = data.message || "Invalid email or password.";
                        errorDiv.style.display = 'block';
                    } else {
                        alert("❌ " + (data.message || "Invalid credentials."));
                    }
                }
            } catch (error) {
                console.error('Login Error:', error);
                alert("Server connection error during login. Please try again later.");
            }
        });
    }
});