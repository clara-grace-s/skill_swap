document.addEventListener("DOMContentLoaded", () => {
    const urlParams = new URLSearchParams(window.location.search);
    const currentSkill = urlParams.get('skill');
    if (currentSkill) {
        document.getElementById('skillDisplayName').innerText = currentSkill;
        document.getElementById('skillDomain').value = currentSkill;
    } else {
        window.location.href = "/skills/";
    }
});

async function submitTeachingProfile() {
    // 1. Grab values
    const hoursVal = document.getElementById('hours_per_week').value;
    const slotsVal = document.getElementById('available_slots').value;
    const participantsVal = document.getElementById('max_participants').value;
    const formElement = document.getElementById('teachForm');

    // 2. Parse values
    const hoursPerWeek = parseInt(hoursVal) || 0;
    const maxParticipants = parseInt(participantsVal) || 0;

    // 3. Validation: Count slots by COMMAS only
    // This allows "Mon/6:00pm" to count as ONE slot.
    const slotArray = slotsVal.split(',').filter(s => s.trim().length > 0);
    const slotCount = slotArray.length;

    // --- CHECK VALIDATIONS ---
    
    // Check if they left the slots completely empty
    if (slotCount === 0 || slotsVal.trim() === "") {
        alert("⚠️ Please enter at least one available slot.");
        return;
    }

    // Flexible Warning: Ask for confirmation if hours and slots don't match 1-to-1
    if (slotCount !== hoursPerWeek) {
        const proceed = confirm(`⚠️ You entered ${hoursPerWeek} hours per week, but provided ${slotCount} slot(s).\n\nIf your sessions are longer or shorter than 1 hour, click OK to proceed. Otherwise, click Cancel to edit.`);
        if (!proceed) {
            return; // Stops the fetch if they click Cancel
        }
    }

    // Check participants
    if (maxParticipants <= 0) {
        alert("⚠️ Please enter a valid number of participants.");
        return;
    }

    // 4. If validations pass, proceed to Fetch
    const formData = new FormData(formElement);
    const csrftoken = document.querySelector('[name=csrfmiddlewaretoken]')?.value || "";

    try {
        const response = await fetch('/api/publish-course/', {
            method: 'POST',
            headers: { 'X-CSRFToken': csrftoken },
            body: formData
        });
        
        const data = await response.json();

        if (response.ok && data.status === 'success') {
            alert("✅ Course published successfully!");
            window.location.href = "/dashboard/";
        } else {
            alert("❌ Error: " + (data.message || "Submission failed."));
        }
    } catch (error) {
        console.error("Error:", error);
        alert("❌ Network error. Check your connection.");
    }
}