// screens/ReportIssueScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, ActivityIndicator, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import apiClient from '../api';

const ReportIssueScreen = ({ route, navigation }) => {
    const { userId } = route.params;
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState(null);
    const [image, setImage] = useState(null); // Will store { uri, base64 }
    const [loading, setLoading] = useState(false);

    const takePhoto = async () => {
        // Request camera permissions
        const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
        if (permissionResult.granted === false) {
            Alert.alert("Permission Required", "You've refused to allow this app to access your camera.");
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5, // Reduce quality to keep base64 string smaller
            base64: true, // Ask for base64 representation
        });

        if (!result.canceled) {
            setImage({ uri: result.assets[0].uri, base64: result.assets[0].base64 });
        }
    };

    const getLocation = async () => {
        // Request location permissions
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Permission to access location was denied');
            return;
        }

        setLoading(true);
        try {
            let loc = await Location.getCurrentPositionAsync({});
            setLocation(loc.coords);
            Alert.alert('Success', 'Location captured!');
        } catch (error) {
            Alert.alert('Error', 'Could not fetch location.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!description || !location) {
            Alert.alert('Error', 'Description and location are required.');
            return;
        }
        setLoading(true);
        try {
            const payload = {
                userId,
                description,
                latitude: location.latitude,
                longitude: location.longitude,
                photo: image ? image.base64 : null, // Send base64 string
            };
            await apiClient.post('/issue', payload);
            Alert.alert('Success', 'Your issue has been reported!');
            navigation.goBack();
        } catch (error) {
            console.error('Submit error:', error.response?.data || error.message);
            Alert.alert('Submission Failed', 'An error occurred while reporting the issue.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <TextInput
                style={styles.input}
                placeholder="Describe the issue..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
            />

            <TouchableOpacity style={styles.button} onPress={takePhoto}>
                <Text style={styles.buttonText}>Take a Photo</Text>
            </TouchableOpacity>
            {image && <Image source={{ uri: image.uri }} style={styles.imagePreview} />}
            
            <TouchableOpacity style={styles.button} onPress={getLocation}>
                <Text style={styles.buttonText}>Get GPS Location</Text>
            </TouchableOpacity>
            {location && (
                <Text style={styles.locationText}>
                    Location Captured: Lat: {location.latitude.toFixed(4)}, Lon: {location.longitude.toFixed(4)}
                </Text>
            )}

            <TouchableOpacity style={[styles.button, styles.submitButton]} onPress={handleSubmit} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Submit Issue</Text>}
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
    input: { backgroundColor: '#fff', padding: 15, borderRadius: 10, borderColor: '#ccc', borderWidth: 1, marginBottom: 15, fontSize: 16, minHeight: 100, textAlignVertical: 'top' },
    button: { backgroundColor: '#007BFF', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 15 },
    buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    submitButton: { backgroundColor: '#28a745', marginTop: 10 },
    imagePreview: { width: '100%', height: 200, borderRadius: 10, marginBottom: 15, resizeMode: 'cover' },
    locationText: { textAlign: 'center', color: '#333', marginBottom: 15, fontStyle: 'italic' }
});

export default ReportIssueScreen;