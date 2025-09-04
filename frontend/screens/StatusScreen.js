// screens/StatusScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import apiClient from '../api';

const StatusScreen = () => {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchIssues = async () => {
        try {
            const response = await apiClient.get('/status');
            setIssues(response.data);
        } catch (error) {
            console.error('Failed to fetch issues:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchIssues();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchIssues();
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <Text style={styles.description}>{item.description}</Text>
            <View style={styles.detailsRow}>
                <Text style={styles.detailText}>Location: {item.latitude.toFixed(2)}, {item.longitude.toFixed(2)}</Text>
                <Text style={styles.detailText}>Photo: {item.hasPhoto ? 'Yes' : 'No'}</Text>
            </View>
            <View style={styles.footerRow}>
                <Text style={styles.reporterText}>Reported by: {item.username}</Text>
                <Text style={[styles.status, getStatusStyle(item.status)]}>{item.status}</Text>
            </View>
        </View>
    );
    
    const getStatusStyle = (status) => {
        switch (status) {
            case 'Processing':
                return { backgroundColor: '#ffc107', color: '#000' };
            case 'Resolved':
                return { backgroundColor: '#28a745', color: '#fff' };
            default:
                return { backgroundColor: '#6c757d', color: '#fff' };
        }
    };

    if (loading) {
        return <ActivityIndicator size="large" color="#007BFF" style={{ flex: 1 }} />;
    }

    return (
        <FlatList
            data={issues}
            renderItem={renderItem}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={<Text style={styles.emptyText}>No issues reported yet.</Text>}
        />
    );
};

const styles = StyleSheet.create({
    container: { padding: 10, backgroundColor: '#f0f2f5' },
    card: { backgroundColor: 'white', padding: 15, marginBottom: 10, borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 3 },
    description: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
    detailsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    detailText: { fontSize: 14, color: '#6c757d' },
    footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10, marginTop: 5 },
    reporterText: { fontSize: 14, fontStyle: 'italic', color: '#495057' },
    status: { fontSize: 14, fontWeight: 'bold', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 5, overflow: 'hidden' },
    emptyText: { textAlign: 'center', marginTop: 50, fontSize: 18, color: '#6c757d' }
});

export default StatusScreen;