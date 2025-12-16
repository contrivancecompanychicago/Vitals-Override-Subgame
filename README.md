# Vitals-Override-Subgame
📄 README.md: DOVIC Simulation House TTRPG
🏥 DOVIC Simulation House: Collaborative TTRPG Engine
A multi-platform engine designed to run a cooperative text-based TTRPG scenario, simulating a medical crisis in the high-pressure environment of the DOVIC Simulation House.

The engine utilizes Dialogflow for natural language processing, a Telegram HTML Mini-Game for skill resolution, Google Apps Script (GAS) for server-less logic and state management, and Discord for narrative and team communication.

🛠️ System Architecture
This project is split across four primary components that communicate via webhooks and APIs:

Discord: Primary interface for narrative, roleplay, and real-time status updates.

Telegram: Interface for high-stakes, mechanical Skill Checks.

Dialogflow: Acts as the natural language router, mapping player commands from Telegram to the appropriate GAS fulfillment logic.

Google Apps Script (GAS): The primary server-less backend, handling game logic, dice rolls, state tracking (Google Sheet), and posting results back to Discord.

HTML Mini-Game: The front-end interface (hosted web app) for Zone 1's Triage Challenge.

🕹️ Zone 1 Subgame: The Triage Challenge
The first major hurdle, Waiting Room Bay 4 Triage, is resolved via an interactive Telegram HTML Mini-Game designed to replace simple dice commands with time-pressured interaction.

Vitals Override Challenge (Tech Check)
This is the first component of the Triage subgame, focusing on the Technology Resident (Dr. Grant).

Mechanic: A rhythm-based precision game where the player must tap a "SYNC" button within a narrow time window while monitoring an erratic ECG line.

Difficulty: The window for successful hits is dynamically adjusted based on the resident's Technology Skill Score, granting a wider margin of error for skilled players.

Success Condition: Achieving 3 successful taps within the 60-second limit.

⚙️ Development and Deployment
I. Backend (Google Apps Script)
All core game logic, resource tracking, and cross-platform communication live here.

File/Code,Description,Required Customization
Code.gs,"Contains doPost() (main logic handler), postToDiscord(), and functions to manage the Google Sheet (Game State and Resident Stats).",SPREADSHEET_ID and DISCORD_WEBHOOK_URL must be replaced with your live IDs/URLs.
Deployment:,"Must be deployed as a Web App with ""Anyone"" access to generate the GAS_WEBHOOK_URL.",

II. Frontend (Telegram HTML Mini-Game)
This is the interactive client for the Vitals Override Challenge.

File Name,Description,Deployment Location
index.html,"The game structure, links style.css and game.js.","HTTPS Web Host (e.g., GitHub Pages)"
style.css,Defines the retro CRT monitor aesthetic (640x360 layout).,Same host as index.html
game.js,"Runs the animation loop (ecgLoop), hit detection, timer, and sends the final result (success/failure) via fetch() to the GAS_WEBHOOK_URL.",Same host as index.html

III. Dialogflow Setup
The agent must be configured to route the skill check commands:

Fulfillment: Point the overall Agent Fulfillment to the deployed GAS_WEBHOOK_URL.

Intent: The Triage_Tech_Check Intent (triggered by phrases like "I fix the IV pump") must respond with a Custom Payload containing an inline Telegram button that launches the hosted index.html URL.

🤝 Getting Started
Fork this repository.

Set up Google Sheet: Create your tracking sheet and record the SPREADSHEET_ID.

Deploy GAS: Paste Code.gs into a new GAS project, customize the constants, and deploy to get the GAS_WEBHOOK_URL.

Host Frontend: Upload index.html, style.css, and game.js to your HTTPS host. Update the GAS_WEBHOOK_URL inside game.js.

Configure Integrations: Update Dialogflow and Discord Webhook settings.
