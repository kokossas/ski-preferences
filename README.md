Ski Trip Preferences

## Project Overview

This project is a simple, serverless web application designed to collect and display ski trip preferences from a group of people, to help decide location and bookings based on everyone's preferences, so the search is with something specific in mind. It's built with vanilla HTML, CSS, and JavaScript for the frontend, and uses Netlify Functions for the backend.

The backend functions are responsible for securely saving user responses to a designated GitHub repository and retrieving them for display on a summary page. This architecture allows for a free, database-less solution that is easy to set up and maintain.

## Building and Running

This project does not have a build step for the frontend. The HTML, CSS, and JavaScript files are served directly. The backend Netlify Functions are automatically deployed by Netlify.

## Features

- **Individual questionnaires** for each person in your group
- **Automatic saving** of responses to your GitHub repository
- **"Welcome back" feature** that remembers users and pre-fills their previous responses on the same device/browser
- **Comparison dashboard** to view all responses side-by-side
- **"Points to Discuss"** section to highlight disagreements
- **Zero cost** - runs on Netlify's free tier (for non consumer use)
- **Secure** - no need to expose GitHub tokens to the client

## Setup Instructions

1.  Fork the repository on GitHub.
2.  Connect the forked repository to a new site on Netlify.
3.  Configure the following environment variables in the Netlify UI:
    *   `GITHUB_TOKEN`: A GitHub Personal Access Token (PAT) with `repo` scope.
    *   `GITHUB_OWNER`: Your GitHub username.
    *   `GITHUB_REPO`: The name of your forked repository.
4.  **Important**: In netlify ensure the build settings of the project are: 
    * `Base Directory`: /
    * `Publish directory`: .
    * `Functions directory`: netlify/functions

### 4. Share the Link

Share your Netlify site URL with your friends to fill out their preferences!

## Viewing Results

- Visit `/summary.html` to see all responses compared side-by-side.
- The "Quick Comparison" table gives you an overview of all responses.
- The "Points to Discuss" section highlights any preferences that are not unanimous.

## Customization

### Modify Questions by changing `index.html`

## Development Conventions

*   **Backend:** The backend consists of three Netlify Functions written in Node.js:
    *   `save-preferences`: Handles saving user responses to the GitHub repository.
    *   `get-responses`: Retrieves all user responses.
    *   `get-user-response`: Retrieves a specific user's response.
*   **Frontend:** The frontend code is in `script.js`. It handles form submission, communication with the Netlify Functions, and rendering of the summary page.
*   **Styling:** All styles are in `style.css`.
*   **Data:** Responses are stored as individual JSON files in the `/responses` directory of the GitHub repository.

## 🤝 Contributing

Feel free to fork this project and customize it for your group's needs! Some ideas:
- Add destination-specific questions


## Privacy

- No personal data is collected beyond what users voluntarily submit.
- All data stays in your GitHub repository.
- No third-party tracking or analytics.

---

**Happy skiing! 🎿⛷️**