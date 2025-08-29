document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('preferencesForm');
    const successMessage = document.getElementById('success-message');
    const errorMessage = document.getElementById('error-message');
    const submitBtn = form.querySelector('.submit-btn');
    const returningUserMessage = document.getElementById('returning-user-message');
    
    // Generate or retrieve persistent user ID
    function getUserSubmissionId() {
        let userId = localStorage.getItem('userSubmissionId');
        if (!userId) {
            userId = generateId();
            localStorage.setItem('userSubmissionId', userId);
        }
        return userId;
    }
    
    // Check for existing submission on page load
    async function checkExistingSubmission() {
        const userId = getUserSubmissionId();
        const userName = localStorage.getItem('userName');
        
        if (!userName) {
            return null;
        }
        
        try {
            const response = await fetch(`/.netlify/functions/get-user-response?userId=${userId}&userName=${encodeURIComponent(userName)}`);
            if (response.ok) {
                const data = await response.json();
                if (data && data.response) {
                    return data.response;
                }
            }
        } catch (error) {
            console.error('Error checking existing submission:', error);
        }
        return null;
    }
    
    // Pre-fill form with existing data
    function prefillForm(data) {
        // Text inputs
        if (data.name) {
            document.getElementById('name').value = data.name;
        }
        
        // Radio buttons
        ['budget', 'nightlife', 'lessons'].forEach(field => {
            if (data[field]) {
                const radio = document.querySelector(`input[name="${field}"][value="${data[field]}"]`);
                if (radio) radio.checked = true;
            }
        });
        
        // Checkboxes
        ['nights', 'accommodation', 'location'].forEach(field => {
            if (data[field] && Array.isArray(data[field])) {
                data[field].forEach(value => {
                    const checkbox = document.querySelector(`input[name="${field}"][value="${value}"]`);
                    if (checkbox) checkbox.checked = true;
                });
            }
        });
        
        // Textarea
        if (data.comments) {
            document.querySelector('textarea[name="comments"]').value = data.comments;
        }
        
        // Update UI for returning user
        submitBtn.textContent = 'Update Preferences';
        if (returningUserMessage) {
            returningUserMessage.style.display = 'block';
        }
    }
    
    // Initialize: Check for existing submission
    let isUpdate = false;
    let existingFileSha = null;
    
    checkExistingSubmission().then(existingData => {
        if (existingData) {
            isUpdate = true;
            existingFileSha = existingData.sha;
            prefillForm(existingData);
        }
    });

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(form);
        const preferences = {};

        // Handle checkboxes, which can have multiple values
        const nights = formData.getAll('nights');
        const accommodation = formData.getAll('accommodation');
        const location = formData.getAll('location');

        for (let [key, value] of formData.entries()) {
            if (key === 'nights' || key === 'accommodation' || key === 'location') {
                // Already handled
            } else {
                preferences[key] = value;
            }
        }

        preferences.nights = nights;
        preferences.accommodation = accommodation;
        preferences.location = location;
        
        preferences.timestamp = new Date().toISOString();
        preferences.userSubmissionId = getUserSubmissionId();
        
        // Store the name for future reference
        localStorage.setItem('userName', preferences.name);
        
        try {
            const result = await savePreferences(preferences, isUpdate, existingFileSha);
            
            // Update the SHA for next update
            if (result && result.sha) {
                existingFileSha = result.sha;
                isUpdate = true;  // Ensure future submissions are updates
            }
            
            showSuccessMessage(isUpdate);
            form.style.display = 'none';
        } catch (error) {
            console.error('Error saving preferences:', error);
            showErrorMessage();
        }
    });

    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    async function savePreferences(preferences, isUpdate, sha) {
        const body = {
            ...preferences,
            isUpdate: isUpdate,
            sha: sha
        };
        
        const response = await fetch('/.netlify/functions/save-preferences', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Failed to save preferences');
        }
        
        // Parse the response to get the new SHA
        const responseData = await response.json();
        return responseData;
    }

    function showSuccessMessage(isUpdate) {
        const message = successMessage.querySelector('p');
        if (message && isUpdate) {
            message.textContent = 'Your preferences have been updated successfully.';
        }
        successMessage.style.display = 'block';
        successMessage.scrollIntoView({ behavior: 'smooth' });
    }

    function showErrorMessage() {
        errorMessage.style.display = 'block';
        errorMessage.scrollIntoView({ behavior: 'smooth' });
    }
});