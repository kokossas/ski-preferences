const fetch = require('node-fetch');

exports.handler = async function(event, context) {
    const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO } = process.env;

    if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
        return {
            statusCode: 500,
            body: 'Missing required environment variables for GitHub integration.'
        };
    }

    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/responses`;

    try {
        const response = await fetch(url, {
            headers: {
                'Authorization': `token ${GITHUB_TOKEN}`,
                'Accept': 'application/vnd.github.v3+json'
            }
        });

        if (!response.ok) {
            // If the directory doesn't exist, return an empty array, which is not an error.
            if (response.status === 404) {
                return {
                    statusCode: 200,
                    body: JSON.stringify([])
                };
            }
            const error = await response.json();
            console.error('GitHub API Error:', error.message);
            return {
                statusCode: response.status,
                body: `Failed to fetch responses: ${error.message}`
            };
        }

        const files = await response.json();
        const jsonFiles = files.filter(file => file.name.endsWith('.json'));

        const responses = await Promise.all(
            jsonFiles.map(async file => {
                const fileResponse = await fetch(file.download_url);
                return await fileResponse.json();
            })
        );

        return {
            statusCode: 200,
            body: JSON.stringify(responses)
        };
    } catch (error) {
        console.error('Error fetching responses:', error);
        return {
            statusCode: 500,
            body: 'An error occurred while fetching responses.'
        };
    }
};
