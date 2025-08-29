const fetch = require('node-fetch');

exports.handler = async function(event, context) {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO } = process.env;
    const preferences = JSON.parse(event.body);
    const { isUpdate, sha, userSubmissionId, ...cleanPreferences } = preferences;

    if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
        return {
            statusCode: 500,
            body: 'Missing required environment variables for GitHub integration.'
        };
    }

    // Use userSubmissionId if available, otherwise fall back to generated ID
    const fileId = userSubmissionId || (Date.now().toString(36) + Math.random().toString(36).substr(2));
    const fileName = `response-${cleanPreferences.name.toLowerCase().replace(/\s+/g, '-')}-${fileId}.json`;
    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/responses/${fileName}`;

    const fileContent = JSON.stringify(cleanPreferences, null, 2);
    const encodedContent = Buffer.from(fileContent).toString('base64');

    const body = {
        message: isUpdate ? `Update ski preferences for ${cleanPreferences.name}` : `Add ski preferences for ${cleanPreferences.name}`,
        content: encodedContent,
        committer: {
            name: 'Ski Pref Bot',
            email: 'bot@example.com'
        }
    };

    // If updating, we need to include the SHA
    if (isUpdate && sha) {
        body.sha = sha;
    } else if (isUpdate) {
        // If it's marked as update but no SHA, try to fetch it
        try {
            const checkResponse = await fetch(url, {
                headers: {
                    'Authorization': `token ${GITHUB_TOKEN}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            });
            
            if (checkResponse.ok) {
                const fileData = await checkResponse.json();
                body.sha = fileData.sha;
            }
        } catch (error) {
            console.log('Could not fetch existing file SHA, will attempt to create new file');
        }
    }

    try {
        const response = await fetch(url, {
            method: 'PUT',
            headers: {
                'Authorization': `token ${GITHUB_TOKEN}`,
                'Content-Type': 'application/json',
                'Accept': 'application/vnd.github.v3+json'
            },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const error = await response.json();
            console.error('GitHub API Error:', error.message);
            
            // If the file already exists and we didn't have a SHA, it's a conflict
            if (response.status === 422 && error.message && error.message.includes('sha')) {
                return {
                    statusCode: 409,
                    body: 'File already exists. Please refresh the page to load your existing data.'
                };
            }
            
            return {
                statusCode: response.status,
                body: `Failed to save preferences: ${error.message}`
            };
        }

        // Get the response data which includes the new SHA
        const responseData = await response.json();
        
        return {
            statusCode: 200,
            body: JSON.stringify({ 
                message: isUpdate ? 'Preferences updated successfully' : 'Preferences saved successfully',
                sha: responseData.content.sha
            })
        };
    } catch (error) {
        console.error('Error saving preferences:', error);
        return {
            statusCode: 500,
            body: 'An error occurred while saving preferences.'
        };
    }
};