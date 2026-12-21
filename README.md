# Quick Answer Chrome Extension

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-6DB33F?logo=springboot&logoColor=white)
![AI](https://img.shields.io/badge/AI-Vision%20Model-black)

Quick Answer is a Chrome extension that captures the active browser tab and sends the screenshot to a Spring Boot backend for AI-powered multiple-choice question analysis. The answer is shown in a compact, movable overlay directly on the current page.

> Built for educational workflows and practice content where AI assistance is permitted.

## Key Features

- **One-click and keyboard capture** - Press `Ctrl+Shift+Y` or click the extension icon.
- **Visible-tab screenshot processing** - Captures only when the user triggers an action.
- **AI vision integration** - Sends the screenshot to an OpenAI-compatible or Google-style vision API.
- **Floating answer overlay** - Displays a concise answer without opening a side panel or new tab.
- **Draggable interface** - Move the overlay anywhere on the screen.
- **Automatic dismissal** - Hides the answer after five seconds.
- **Configurable backend** - Change the local or remote API endpoint from the options page.
- **Secure API-key handling** - Keeps provider credentials in the Spring Boot environment rather than extension code.
- **Clear error feedback** - Shows API, network, and configuration errors inside the overlay.

## How It Works

```text
Chrome Extension
      |
      | 1. Capture visible tab
      v
Content Script / Background Worker
      |
      | 2. POST screenshot as Base64
      v
Spring Boot REST API
      |
      | 3. Send image and prompt to AI provider
      v
Vision Model
      |
      | 4. Return compact answer
      v
Movable Overlay on the Webpage
```

## Tech Stack

| Layer | Technology |
|---|---|
| Browser extension | Chrome Manifest V3, JavaScript |
| Page UI | Shadow DOM, CSS |
| Backend | Java 21, Spring Boot 3.5 |
| HTTP communication | Spring `RestClient` |
| AI providers | Groq/OpenAI-compatible APIs or Google-compatible vision APIs |
| Configuration | Chrome Storage, environment variables |

## Project Structure

```text
QuickAnswerExtension/
├── chrome-extension/
│   ├── background.js     # Screenshot capture and API communication
│   ├── content.js        # Draggable answer overlay
│   ├── manifest.json     # Chrome extension configuration
│   ├── options.html      # Backend settings UI
│   └── options.js        # Options storage logic
└── spring-backend/
    ├── pom.xml
    └── src/main/
        ├── java/dev/quickanswer/
        │   ├── AnswerController.java
        │   └── QuickAnswerApplication.java
        └── resources/application.properties
```

## Requirements

- Google Chrome
- Java 21 or newer
- Maven 3.9 or newer
- A valid AI provider API key
- Access to a vision-capable model

## Run the Backend

Set the API key in the terminal. Do not add the key to source files or commit it to version control.

### Windows PowerShell

```powershell
$env:GROQ_API_KEY="replace_with_your_api_key"

cd spring-backend
mvn spring-boot:run
```

The backend starts at:

```text
http://localhost:8080
```

### Optional Configuration

```powershell
$env:GROQ_BASE_URL="https://api.groq.com/openai/v1/chat/completions"
$env:GROQ_MODEL="qwen/qwen3.8-27b"
```

The default endpoint is Groq's OpenAI-compatible chat-completions API. `GROQ_BASE_URL` can also use the API root, and `GROQ_MODEL` can be changed when the provider supports another model.

## Install the Chrome Extension

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `chrome-extension` folder.
5. Open **Extension options** to configure the backend URL if required.
6. Open `chrome://extensions/shortcuts` if you want to customize `Ctrl+Shift+Y`.

## Usage

1. Start the Spring Boot backend.
2. Open a webpage containing a multiple-choice question.
3. Press `Ctrl+Shift+Y` or click the extension icon.
4. Wait for the AI response.
5. Drag the overlay to reposition it or click `×` to close it.

The overlay automatically disappears after five seconds.

## API Endpoint

```text
POST http://localhost:8080/api/answer
Content-Type: application/json
```

Request body:

```json
{
  "imageDataUrl": "data:image/png;base64,<base64-image>"
}
```

Response body:

```json
{
  "answer": "Q3 Ans B"
}
```

## Engineering Highlights

- Uses Manifest V3 service-worker and scripting APIs.
- Keeps provider credentials on the server instead of exposing them to the browser.
- Parses and validates image data URLs before forwarding them.
- Supports both OpenAI-compatible and Google-compatible vision response formats.
- Uses isolated Shadow DOM styles to prevent conflicts with host webpages.
- Handles HTTP and provider errors with actionable response messages.
- Uses configurable timeouts for API connectivity and response processing.
