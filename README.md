# Focus Timer

A simple and responsive productivity application built with React Native and Expo. Focus Timer helps users manage their focus sessions, customize timer durations, and track completed sessions.

## Live Demo

[Open Focus Timer](https://glowing-tanuki-477687.netlify.app/)

## Features

- Countdown focus timer.
- Preset durations: 25, 10, and 5 minutes.
- Custom timer duration using hours and minutes.
- Start, pause, resume, and reset controls.
- Animated circular progress indicator.
- Session completion notification with browser sound and mobile vibration on supported devices.
- Completed session history.
- Local session storage.
- Delete individual sessions.
- Clear all history with confirmation dialogs.
- Mobile and web support.

## Technology Stack

| Technology | Purpose |
|---|---|
| React Native | User interface |
| Expo | Cross-platform development |
| JavaScript | Application logic |
| React Hooks | State and lifecycle management |
| React Native SVG | Circular progress indicator |
| AsyncStorage | Local session persistence |
| Netlify | Web application hosting |

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Visual Studio Code (recommended)

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project directory

```bash
cd FocusTimer
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npx expo start
```

To run the web version:

```bash
npx expo start --web
```

## Web Deployment

The web application was exported using Expo:

```bash
npx expo export --platform web
```

The generated production build was deployed using Netlify.

## Data Storage

Completed focus sessions are stored locally using AsyncStorage. This allows session history to remain available after closing and reopening the application on the same device and browser storage.

Session data is not automatically synchronized between devices.

## Future Improvements

- Daily and weekly productivity statistics.
- Cloud synchronization.
- Additional timer customization.
- More notification options.

## Developer

Developed as a productivity application project using React Native and Expo.