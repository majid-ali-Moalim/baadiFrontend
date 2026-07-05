# Baadi - Community Platform

A React Native Expo app built with TypeScript for community engagement and local connections.

## Features

- 🔐 Complete Authentication Flow
  - User Registration with email verification
  - Login/Logout functionality
  - Password reset via email
  - JWT token management with automatic refresh
  - Secure token storage using Expo SecureStore

- 📱 Modern UI/UX
  - Built with NativeWind (Tailwind CSS for React Native)
  - Responsive design for all screen sizes
  - Loading states and error handling
  - Toast notifications for user feedback

- 🏠 Main App Features
  - Home screen with user dashboard
  - Community search functionality
  - Create and share posts
  - Notifications system
  - User profile management

## Tech Stack

- **React Native** with **Expo**
- **TypeScript** for type safety
- **React Navigation** for navigation
- **Axios** for API calls
- **Expo SecureStore** for secure token storage
- **NativeWind** for styling
- **React Native Toast Message** for notifications

## Backend Integration

The app is configured to work with an ASP.NET Core Web API backend running on:
```
http://192.168.18.37:5244/api/v1/auth
```

### API Endpoints Used:
- `POST /register` - User registration
- `POST /login` - User authentication
- `POST /verify-email` - Email verification
- `POST /forgot-password` - Password reset request
- `POST /reset-password` - Password reset confirmation
- `POST /refresh-token` - Token refresh
- `POST /logout` - User logout

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Development Server**
   ```bash
   npx expo start
   ```

3. **Run on Device/Simulator**
   - Scan the QR code with Expo Go app (iOS/Android)
   - Or press `i` for iOS simulator
   - Or press `a` for Android emulator

## Project Structure

```
src/
├── context/
│   └── AuthContext.tsx          # Authentication context and state management
├── navigation/
│   ├── AppNavigator.tsx         # Main app navigation setup
│   ├── AuthStack.tsx            # Authentication flow navigation
│   └── MainTabs.tsx             # Main app tab navigation
├── screens/
│   ├── auth/                    # Authentication screens
│   │   ├── SignUpScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── VerifyEmailScreen.tsx
│   │   ├── ForgotPasswordScreen.tsx
│   │   ├── ResetPasswordScreen.tsx
│   │   ├── UserPolicyScreen.tsx
│   │   └── CodeOfConductScreen.tsx
│   └── main/                    # Main app screens
│       ├── HomeScreen.tsx
│       ├── SearchScreen.tsx
│       ├── CreatePostScreen.tsx
│       ├── NotificationsScreen.tsx
│       └── ProfileScreen.tsx
├── services/
│   └── api.ts                   # API service with Axios configuration
└── utils/
    ├── constants.ts             # App constants and configuration
    └── validation.ts            # Form validation utilities
```

## Authentication Flow

1. **Registration**: User fills out registration form → User Policy → Code of Conduct → Email Verification
2. **Login**: User enters credentials → Token storage → Navigate to main app
3. **Password Reset**: Email request → Verification code → New password setup
4. **Token Management**: Automatic token refresh, secure storage, logout cleanup

## Key Features

### Security
- JWT tokens stored securely using Expo SecureStore
- Automatic token refresh on expiration
- Secure API communication with proper headers
- Input validation and sanitization

### User Experience
- Loading indicators during API calls
- Toast notifications for success/error messages
- Form validation with helpful error messages
- Responsive design with proper keyboard handling

### Navigation
- Stack navigation for authentication flow
- Tab navigation for main app
- Proper navigation state management
- Deep linking support ready

## Configuration

### Backend URL
Update the backend URL in `src/services/api.ts` if needed:
```typescript
const BASE_URL = 'http://192.168.18.37:5244/api/v1/auth';
```

### API Timeout
Adjust API timeout in `src/services/api.ts`:
```typescript
timeout: 10000, // 10 seconds
```

## Development Notes

- All screens are fully typed with TypeScript
- Error handling is implemented throughout the app
- Loading states provide good user feedback
- The app follows React Native best practices
- Code is organized in a scalable structure

## Testing

To test the authentication flow:
1. Start the backend server on `http://192.168.18.37:5244`
2. Run the Expo app
3. Try the registration flow
4. Test login/logout functionality
5. Verify email verification works
6. Test password reset flow

## Troubleshooting

### Common Issues:
1. **Network Error**: Ensure backend server is running and accessible
2. **Token Issues**: Clear app data and try logging in again
3. **Navigation Issues**: Check that all screen names match in navigation setup

### Debug Mode:
Enable debug mode in Expo Go app to see console logs and network requests.

## Contributing

1. Follow TypeScript best practices
2. Use consistent naming conventions
3. Add proper error handling
4. Test on both iOS and Android
5. Update documentation for new features

## License

This project is licensed under the MIT License.
