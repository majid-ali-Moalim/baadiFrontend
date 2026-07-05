# Baadi App Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npx expo start
   ```

3. **Run on Device**
   - Install Expo Go app on your phone
   - Scan the QR code from the terminal
   - Or press `i` for iOS simulator / `a` for Android emulator

## Environment Configuration

Expo automatically injects any `EXPO_PUBLIC_*` variables into the JS bundle.

1. Create a `.env` file in the project root:
   ```
   EXPO_PUBLIC_API_URL=http://192.168.15.102:5250
   ```
   (Replace the value with the IP/host where your backend is reachable.)
2. Restart Expo: `npx expo start --clear`
3. Rebuild the native bundle (or reload Expo Go) so the new URL is used.

## Backend Requirements

Make sure your backend is reachable from the device/emulator via the URL you set in `EXPO_PUBLIC_API_URL`. For local testing on the same network this is usually:
```
http://<your-computer-ip>:5250
```

## Testing the Authentication Flow

1. **Registration Flow**:
   - Tap "Sign Up" 
   - Fill out the registration form
   - Accept User Policy and Code of Conduct
   - Enter verification code (check your email)

2. **Login Flow**:
   - Enter email and password
   - Should navigate to main app with tabs

3. **Password Reset**:
   - Tap "Forgot Password" on login screen
   - Enter email address
   - Check email for reset code
   - Enter code and new password

## Features Included

✅ Complete Authentication System
✅ JWT Token Management
✅ Secure Token Storage
✅ Email Verification
✅ Password Reset
✅ Navigation (Auth Stack + Main Tabs)
✅ Loading States & Error Handling
✅ Toast Notifications
✅ Modern UI with NativeWind
✅ TypeScript Support

## Project Structure

```
├── App.tsx                    # Main app component
├── src/
│   ├── context/
│   │   └── AuthContext.tsx    # Authentication state management
│   ├── navigation/
│   │   ├── AppNavigator.tsx   # Main navigation setup
│   │   ├── AuthStack.tsx      # Auth flow navigation
│   │   └── MainTabs.tsx       # Main app tabs
│   ├── screens/
│   │   ├── auth/              # Authentication screens
│   │   └── main/              # Main app screens
│   ├── services/
│   │   └── api.ts             # API service with Axios
│   └── utils/
│       ├── constants.ts       # App constants
│       └── validation.ts      # Form validation
├── package.json
├── app.json
├── babel.config.js
├── tailwind.config.js
└── tsconfig.json
```

## Next Steps

1. Replace placeholder assets in `/assets/` folder
2. Customize the UI colors and branding
3. Add more features to the main app
4. Implement push notifications
5. Add offline support
6. Set up analytics

## Troubleshooting

- **Network Error**: Check if backend is running on correct URL
- **Build Issues**: Try clearing cache with `npx expo start --clear`
- **Token Issues**: Clear app data and re-login

The app is now ready to run with `npx expo start`!
