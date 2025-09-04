// screens/HomeScreen.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking, Alert } from 'react-native';

const HomeScreen = ({ route, navigation }) => {
    // Get the userId passed from the SignIn screen
    const { userId } = route.params;

    const handleContact = (method) => {
        let url;
        switch (method) {
            case 'call':
                url = 'tel:+1234567890'; // Dummy phone number
                break;
            case 'sms':
                url = 'sms:+1234567890'; // Dummy phone number
                break;
            case 'email':
                url = 'mailto:support@civicapp.org'; // Dummy email
                break;
        }
        Linking.canOpenURL(url)
            .then(supported => {
                if (!supported) {
                    Alert.alert('Error', 'This feature is not supported on your device.');
                } else {
                    return Linking.openURL(url);
                }
            })
            .catch(err => console.error('An error occurred', err));
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerText}>Dashboard</Text>
            </View>

            {/* Placeholder for Map */}
            <View style={styles.mapPlaceholder}>
                <Text style={styles.placeholderText}>Map View Placeholder</Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionContainer}>
                <TouchableOpacity 
                    style={[styles.actionButton, { backgroundColor: '#28a745' }]} 
                    onPress={() => navigation.navigate('ReportIssue', { userId })}
                >
                    <Text style={styles.actionButtonText}>Report New Issue</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.actionButton, { backgroundColor: '#17a2b8' }]} 
                    onPress={() => navigation.navigate('Status')}
                >
                    <Text style={styles.actionButtonText}>Check Status</Text>
                </TouchableOpacity>
            </View>

            {/* App Info Sections */}
            <View style={styles.infoCard}>
                <Text style={styles.cardTitle}>About the App</Text>
                <Text style={styles.cardContent}>This application allows citizens to report civic issues like potholes, broken streetlights, or waste management problems directly to the concerned authorities.</Text>
            </View>
            
            <View style={styles.infoCard}>
                <Text style={styles.cardTitle}>Contact Us</Text>
                <Text style={styles.cardContent}>Have questions or need help? Reach out to our support team.</Text>
                <View style={styles.contactButtons}>
                    <TouchableOpacity style={styles.contactBtn} onPress={() => handleContact('call')}><Text style={styles.contactBtnText}>Call</Text></TouchableOpacity>
                    <TouchableOpacity style={styles.contactBtn} onPress={() => handleContact('sms')}><Text style={styles.contactBtnText}>SMS</Text></TouchableOpacity>
                    <TouchableOpacity style={styles.contactBtn} onPress={() => handleContact('email')}><Text style={styles.contactBtnText}>Email</Text></TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    header: { padding: 20, backgroundColor: '#fff' },
    headerText: { fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
    mapPlaceholder: { height: 200, backgroundColor: '#e9ecef', justifyContent: 'center', alignItems: 'center', margin: 15, borderRadius: 10 },
    placeholderText: { color: '#6c757d', fontSize: 18 },
    actionContainer: { flexDirection: 'row', justifyContent: 'space-around', marginHorizontal: 15, marginBottom: 15 },
    actionButton: { flex: 1, padding: 15, borderRadius: 10, marginHorizontal: 5, alignItems: 'center' },
    actionButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    infoCard: { backgroundColor: 'white', padding: 20, marginHorizontal: 15, marginBottom: 15, borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 3 },
    cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
    cardContent: { fontSize: 16, lineHeight: 22, color: '#495057' },
    contactButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
    contactBtn: { backgroundColor: '#007BFF', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 5 },
    contactBtnText: { color: 'white', fontWeight: 'bold' }
});

export default HomeScreen;