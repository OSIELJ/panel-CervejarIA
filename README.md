# Craft Beer Admin Panel

A desktop admin panel application for managing craft-beer club loyalty points, built with Electron, React, and Firebase.

## Features

- 🔐 Firebase Authentication (email/password)
- 📊 Dashboard with quick access to features
- 🎯 QR Code Generation with two modes:
  - **Fixed Points Mode**: Direct points value input
  - **Points per Real Mode**: Automatic calculation based on purchase amount
- 📋 QR Codes List: View and manage all generated QR codes
- 💾 Firestore Integration: All QR codes are saved to Firebase
- 🖼️ QR Code Download: Download generated QR codes as PNG

## Tech Stack

- **Electron**: Desktop application framework
- **React**: UI library
- **Firebase**: Authentication and Firestore database
- **Material UI**: UI components and styling
- **React Router**: Navigation
- **qrcode.react**: QR code generation

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication (Email/Password)
3. Create a Firestore database
4. Copy your Firebase configuration
5. Open `src/services/firebase.js` and replace the placeholder values:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 3. Set Up Firestore Rules

In Firebase Console, go to Firestore Database > Rules and add:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /qr_codes/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 4. Create Admin User

1. In Firebase Console, go to Authentication
2. Add a user with email/password
3. Use these credentials to log in to the admin panel

## Running the Application

### Development Mode

```bash
npm run dev
```

This will start the React development server and launch Electron.

### Production Build

```bash
npm run build
npm run electron
```

### Build Executable

```bash
npm run build-electron
```

This will create platform-specific installers in the `dist` folder.

## Project Structure

```
admin-panel/
├── electron/
│   ├── main.js          # Electron main process
│   └── preload.js       # Electron preload script
├── public/
│   └── index.html       # HTML template
├── src/
│   ├── components/
│   │   ├── Layout.jsx           # Main layout with navigation
│   │   └── ProtectedRoute.jsx   # Route protection
│   ├── screens/
│   │   ├── Login.jsx            # Login screen
│   │   ├── Dashboard.jsx        # Dashboard
│   │   ├── GenerateQr.jsx       # QR code generation
│   │   └── QrList.jsx           # QR codes list
│   ├── services/
│   │   ├── firebase.js          # Firebase configuration
│   │   ├── authService.js       # Authentication service
│   │   └── qrCodeService.js     # QR code Firestore operations
│   ├── utils/
│   │   ├── qrGenerator.js       # QR code generation utilities
│   │   └── pointsCalculator.js  # Points calculation utilities
│   ├── App.jsx                  # Main app component
│   └── index.js                 # Entry point
├── package.json
└── README.md
```

## QR Code Payload Format

When a QR code is generated, it contains a JSON payload:

```json
{
  "points": 100,
  "token": "uuid-v4-token",
  "timestamp": 1234567890
}
```

This payload is saved to Firestore in the `qr_codes` collection with the following structure:

- `id`: Document ID
- `points`: Number of points
- `token`: Unique UUID token
- `createdAt`: Unix timestamp
- `used`: Boolean (default: false)
- `mode`: "fixed" or "per_real"
- `pointsPerReal`: Number or null
- `amountReais`: Number or null

## User App Integration

The user app (separate from this admin panel) should:

1. Scan the QR code
2. Parse the JSON payload
3. Send `token` and `points` to your backend/Firebase
4. Validate:
   - Token exists in Firestore
   - QR code is not already used (`used === false`)
5. Apply points to user account
6. Mark QR code as used (`used = true`)

## License

This project is proprietary software for craft-beer club administration.

