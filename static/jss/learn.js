document.addEventListener("DOMContentLoaded", () => {
    const urlParams = new URLSearchParams(window.location.search);
    const currentSkill = urlParams.get('skill');

    if (currentSkill) {
        const displayName = document.getElementById('skillDisplayName');
        if (displayName) displayName.innerText = currentSkill;
        fetchMentors(currentSkill);
    } else {
        window.location.href = "/skills/";
    }
});

async function fetchMentors(skill) {
    const resultsContainer = document.getElementById('teacherResults');
    
    try {
        const response = await fetch(`/api/get-mentors/?skill=${encodeURIComponent(skill)}`);
        const mentors = await response.json();

        if (mentors.length > 0) {
            resultsContainer.innerHTML = mentors.map(m => {
                // Generate review HTML if reviews exist
                const reviewsHtml = (m.reviews && m.reviews.length > 0) 
                    ? m.reviews.map(rev => `
                        <div class="review-item" style="border-bottom: 1px solid #eee; padding: 8px 0;">
                            <div style="color: #ffcc00; font-size: 0.8rem;">
                                ${'★'.repeat(rev.rating)}${'☆'.repeat(5 - rev.rating)}
                            </div>
                            <p style="font-style: italic; font-size: 0.85rem; margin: 4px 0;">"${rev.comment}"</p>
                            <small style="color: #888;">— ${rev.student_name}</small>
                        </div>
                    `).join('') 
                    : '<p style="color: #999; font-size: 0.8rem;">No reviews yet.</p>';

                return `
                    <div class="mentor-card">
                        <div style="display: flex; justify-content: space-between; align-items: baseline;">
                            <h4>${m.name}</h4>
                            <span style="font-weight: bold; color: var(--primary-teal);">⭐ ${m.avg_rating || 'N/A'}</span>
                        </div>
                        <p><strong>Experience:</strong> ${m.experience_years} Years</p>
                        <p><strong>Duration:</strong> ${m.course_duration} (${m.hours_per_week} hrs/wk)</p>
                        
                        ${m.syllabus_url ? `<a href="${m.syllabus_url}" target="_blank" style="color: var(--primary-teal); text-decoration: none; font-size: 0.9rem;">📄 View Syllabus</a>` : ''}
                        
                        <div class="mentor-feedback-box" style="margin-top: 15px; background: #f9f9f9; padding: 10px; border-radius: 8px;">
                            <h5 style="margin-bottom: 8px; font-size: 0.85rem; text-transform: uppercase; color: #666;">Recent Feedback</h5>
                            ${reviewsHtml}
                        </div>

                        <button onclick="requestEnrollment(${m.id})" class="btn-primary" style="margin-top:15px; width: 100%;">Request to Connect</button>
                    </div>
                `;
            }).join('');
        } else {
            resultsContainer.innerHTML = `<p class="empty-state">No mentors found for <strong>${skill}</strong> yet. Be the first to teach it!</p>`;
        }
    } catch (error) {
        console.error("Fetch error:", error);
        resultsContainer.innerHTML = "<p>Error loading mentors. Please check your connection.</p>";
    }
}

async function requestEnrollment(courseId) {
    const csrfInput = document.querySelector('[name=csrfmiddlewaretoken]');
    if (!csrfInput) return alert("Security token missing!");

    try {
        const response = await fetch(`/enroll/${courseId}/`, {
            method: 'POST',
            headers: {
                'X-CSRFToken': csrfInput.value,
                'Content-Type': 'application/json'
            }
        });

        if (response.redirected) {
            window.location.href = "/start-swapping/";
            return;
        }

        const data = await response.json();
        alert(response.ok ? "✅ " + data.message : "❌ " + data.message);
        if (response.ok) window.location.href = "/dashboard/";
    } catch (error) {
        alert("Failed to read server response.");
    }
}