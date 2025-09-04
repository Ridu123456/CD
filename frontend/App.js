// App.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import all the screens
import SignInScreen from './screens/SignInScreen';
import SignUpScreen from './screens/SignUpScreen';
import HomeScreen from './screens/HomeScreen';
import ReportIssueScreen from './screens/ReportIssueScreen';
import StatusScreen from './screens/StatusScreen';

// Create a navigation stack
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="SignIn"
        screenOptions={{
          headerStyle: { backgroundColor: '#007BFF' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen name="SignIn" component={SignInScreen} options={{ title: 'Civic Issue Reporter - Sign In' }} />
        <Stack.Screen name="SignUp" component={SignUpScreen} options={{ title: 'Create an Account' }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
        <Stack.Screen name="ReportIssue" component={ReportIssueScreen} options={{ title: 'Report a New Issue' }} />
        <Stack.Screen name="Status" component={StatusScreen} options={{ title: 'Issue Status' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}