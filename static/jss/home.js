/* ==========================================
   home.js - Global Logic & Feedback Setup
   ========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // 1. Auto Update Footer Year
    const yearElement = document.getElementById("year");
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // 2. Star Rating Interaction Logic
    const stars = document.querySelectorAll('.star');
    const ratingInput = document.getElementById('selectedRatingValue');

    if (stars.length > 0) {
        stars.forEach(star => {
            // Handle Hover (highlighting up to the current star)
            star.addEventListener('mouseover', () => {
                const value = star.getAttribute('data-value');
                highlightStars(value, 'hovered');
            });

            // Remove Hover highlight
            star.addEventListener('mouseout', () => {
                removeHighlights('hovered');
            });

            // Handle Click (set the permanent rating)
            star.addEventListener('click', () => {
                const value = star.getAttribute('data-value');
                if (ratingInput) ratingInput.value = value;
                highlightStars(value, 'selected');
            });
        });
    }

    function highlightStars(value, className) {
        stars.forEach(s => {
            if (parseInt(s.getAttribute('data-value')) <= parseInt(value)) {
                s.classList.add(className);
            } else {
                s.classList.remove(className);
            }
        });
    }

    function removeHighlights(className) {
        stars.forEach(s => s.classList.remove(className));
    }

    // 3. Personalized Dashboard Initialization
    if (window.location.pathname.includes("dashboard")) {
        const welcomeText = document.getElementById("welcomeUser");
        const storedName = localStorage.getItem("userName");
        
        if (welcomeText) {
            welcomeText.innerText = storedName ? `Welcome back, ${storedName}!` : "Welcome to your Dashboard";
        }

        const skillText = document.getElementById("teachingSkillDisplay");
        const expText = document.getElementById("teachingExpDisplay");
        const storedSkill = localStorage.getItem("teachingSkill");
        const storedExp = localStorage.getItem("teachingExp");

        if (storedSkill && skillText) skillText.innerText = storedSkill;
        if (storedExp && expText) expText.innerText = `${storedExp} Years`;

        const mentorText = document.getElementById("mentorNameDisplay");
        const storedMentor = localStorage.getItem("selectedMentor");
        if (storedMentor && mentorText) mentorText.innerText = storedMentor;
    }

    // 4. UX Improvement: Close Feedback Modal on Outside Click
    window.addEventListener('click', function(event) {
        const feedbackModal = document.getElementById('feedbackModal');
        // If the click target is the modal container background, close it
        if (event.target === feedbackModal) {
            closeFeedbackModal();
        }
    });
});

// ==========================================
// FEEDBACK MODAL LOGIC
// ==========================================

// 0. Helper function to grab the Django CSRF token securely
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// 1. Opens the Feedback Modal
function openFeedbackModal(courseId) {
    const modal = document.getElementById('feedbackModal');
    const mentorIdInput = document.getElementById('feedbackMentorId');
    const ratingInput = document.getElementById('selectedRatingValue');
    const stars = document.querySelectorAll('.star');

    if (modal && mentorIdInput) {
        mentorIdInput.value = courseId; // Locks in the specific mentor course ID
        
        // Reset Star Selection UI on open
        if (ratingInput) ratingInput.value = ""; 
        stars.forEach(s => s.classList.remove('selected', 'hovered'));
        
        modal.classList.remove('hidden-panel');
        modal.style.display = 'block'; 
    }
}

// 2. Closes the Modal
function closeFeedbackModal() {
    const modal = document.getElementById('feedbackModal');
    const form = document.getElementById('feedbackForm');
    
    if (modal) {
        modal.classList.add('hidden-panel');
        modal.style.display = 'none';
    }
    
    if (form) {
        form.reset(); // Clears the text box and inputs
    }
}

// 3. Submits the Form Data to Django
async function submitFeedback(event) {
    event.preventDefault(); // Stops the page from refreshing
    
    // Check if the user actually clicked a star rating
    const ratingInput = document.getElementById('selectedRatingValue');
    if (!ratingInput || !ratingInput.value) {
        alert("⚠️ Please select a star rating before submitting.");
        return; // Stops the function from running further
    }

    const formElement = document.getElementById('feedbackForm');
    const formData = new FormData(formElement);
    
    // Grab the CSRF token using the secure cookie method
    const csrfToken = getCookie('csrftoken');

    try {
        const response = await fetch('/api/submit-feedback/', {
            method: 'POST',
            headers: { 
                'X-CSRFToken': csrfToken // Send the secure token to Django
            },
            body: formData
        });
        
        const data = await response.json();

        if (response.ok && data.status === 'success') {
            alert("⭐ Thank you! Your feedback has been posted.");
            closeFeedbackModal();
            location.reload(); // Refresh to show the new review immediately
        } else {
            alert("❌ Failed to submit: " + (data.message || "Unknown error occurred."));
        }
    } catch (error) {
        console.error("Feedback error:", error);
        alert("Server connection error. Check your console for details.");
    }
}