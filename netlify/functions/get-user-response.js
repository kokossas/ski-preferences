const fetch = require('node-fetch');

exports.handler = async function(event, context) {
    const { userId, userName } = event.queryStringParameters || {};
    
    if (!userId || !userName) {
        return {
            statusCode: 400,
            body: JSON.stringify({ error: 'Missing userId or userName parameter' })
        };
    }
    
    const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO } = process.env;

    if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Missing required environment variables for GitHub integration.' })
        };
    }

    // Construct the filename pattern
    const filePrefix = `response-${userName.toLowerCase().replace(/\s+/g, '-')}-${userId}`;
    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/responses`;

    try {
        // First, get the list of files in the responses directory
        const listResponse = await fetch(url, {
            headers: {
                'Authorization': `token ${GITHUB_TOKEN}`,
                'Accept': 'application/vnd.github.v3+json'
            }
        });

        if (!listResponse.ok) {
            if (listResponse.status === 404) {
                return {
                    statusCode: 200,
                    body: JSON.stringify({ response: null })
                };
            }
            const error = await listResponse.json();
            console.error('GitHub API Error:', error.message);
            return {
                statusCode: listResponse.status,
                body: JSON.stringify({ error: `Failed to fetch responses: ${error.message}` })
            };
        }

        const files = await listResponse.json();
        
        // Find the user's file
        const userFile = files.find(file => file.name.startsWith(filePrefix));
        
        if (!userFile) {
            return {
                statusCode: 200,
                body: JSON.stringify({ response: null })
            };
        }

        // Get the file content
        const fileResponse = await fetch(userFile.url, {
            headers: {
                'Authorization': `token ${GITHUB_TOKEN}`,
                'Accept': 'application/vnd.github.v3+json'
            }
        });

        if (!fileResponse.ok) {
            const error = await fileResponse.json();
            console.error('GitHub API Error:', error.message);
            return {
                statusCode: fileResponse.status,
                body: JSON.stringify({ error: `Failed to fetch file content: ${error.message}` })
            };
        }

        const fileData = await fileResponse.json();
        const content = JSON.parse(Buffer.from(fileData.content, 'base64').toString());
        
        // Include the SHA for potential updates
        content.sha = fileData.sha;

        return {
            statusCode: 200,
            body: JSON.stringify({ response: content })
        };
    } catch (error) {
        console.error('Error fetching user response:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'An error occurred while fetching user response.' })
        };
    }
};