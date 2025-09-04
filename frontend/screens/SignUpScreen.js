// screens/SignUpScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import apiClient from '../api'; // Import the centralized API client

//screen navigation component , so we can move to the next screen
const SignUpScreen = ({ navigation }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSignUp = async () => {
        if (!username.trim() || !password.trim()) {
            Alert.alert('Error', 'Username and password cannot be empty.');
            return;
        }
        try {
            const response = await apiClient.post('/signup', { username, password });
            Alert.alert('Success', 'Account created successfully! Please sign in.');
            navigation.navigate('SignIn');
        } catch (error) {
            console.error('Signup error:', error.response?.data || error.message);
            const errorMessage = error.response?.data?.error || 'An unexpected error occurred.';
            Alert.alert('Signup Failed', errorMessage);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Create Account</Text>
            <TextInput
                style={styles.input}
                placeholder="Username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
            />
            <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />
            <TouchableOpacity style={styles.button} onPress={handleSignUp}>
                <Text style={styles.buttonText}>Sign Up</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#333' },
    input: { height: 50, borderColor: '#ccc', borderWidth: 1, marginBottom: 15, paddingHorizontal: 15, borderRadius: 10, backgroundColor: '#fff' },
    button: { backgroundColor: '#28a745', padding: 15, borderRadius: 10, alignItems: 'center' },
    buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});

export default SignUpScreen;