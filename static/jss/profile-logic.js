// profile-logic.js

let selectedSkill = "";

// --- NEW LANGUAGE MODAL LOGIC ---

// 1. Open the Language Selection Modal
function openLanguageModal(event) {
    if (event) event.preventDefault();
    const langModal = document.getElementById('languageSelectionModal');
    langModal.style.display = "block";
    langModal.classList.remove('hidden-panel');
}

// 2. Close the Language Selection Modal
function closeLanguageModal() {
    document.getElementById('languageSelectionModal').style.display = "none";
}

// 3. User clicks a specific language from the grid
function selectLanguage(languageName) {
    closeLanguageModal(); // Close the language grid pop-up
    openSkillAction(languageName); // Instantly open the Teach/Learn pop-up!
}

// --- ORIGINAL TEACH/LEARN MODAL LOGIC ---

// 4. Opens the Teach/Learn modal
function openSkillAction(skillName) {
    selectedSkill = skillName;
    document.getElementById('modalSkillName').innerText = skillName;
    
    const modal = document.getElementById('skillModal');
    modal.style.display = "block";
    modal.classList.remove('hidden-panel');
}

// 5. Closes the Teach/Learn modal
function closeModal() {
    document.getElementById('skillModal').style.display = "none";
}

// 6. Redirect to Teach Page
function showTeachForm() {
    if (!selectedSkill) {
        alert("Please select a skill first.");
        return;
    }
    window.location.href = "/teach/?skill=" + encodeURIComponent(selectedSkill);
}

// 7. Redirect to Learn Page
function showTeachers() {
    if (!selectedSkill) {
        alert("Please select a skill first.");
        return;
    }
    window.location.href = "/learn/?skill=" + encodeURIComponent(selectedSkill);
}

// 8. Global Event Listener (closes BOTH modals if you click the dark background)
window.onclick = function(event) {
    const skillModal = document.getElementById('skillModal');
    const langModal = document.getElementById('languageSelectionModal');
    
    if (event.target == skillModal) closeModal();
    if (event.target == langModal) closeLanguageModal();
};