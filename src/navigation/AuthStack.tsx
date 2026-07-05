import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SignUpScreen from '../screens/auth/SignUpScreen';
import { UserPolicyScreen } from '../screens/auth/UserPolicyScreen';
import { CodeOfConductScreen } from '../screens/auth/CodeOfConductScreen';
import { VerifyEmailScreen } from '../screens/auth/VerifyEmailScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { ResetPasswordScreen } from '../screens/auth/ResetPasswordScreen';
import OnboardingScreen1 from '../screens/auth/OnboardingScreen1';
import OnboardingScreen2 from '../screens/auth/OnboardingScreen2';
import OnboardingScreen3 from '../screens/auth/OnboardingScreen3';

export type AuthStackParamList = {
  SignUp: undefined;
  UserPolicy: undefined;
  CodeOfConduct: undefined;
  VerifyEmail: { email?: string };
  Login: { prefillEmail?: string; prefillPassword?: string };
  ForgotPassword: undefined;
  ResetPassword: { email?: string };
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthStack: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="UserPolicy" component={UserPolicyScreen} />
      <Stack.Screen name="CodeOfConduct" component={CodeOfConductScreen} />
      <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
};
