import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Storage } from '../utils/storage';
import { Plant, CareLog } from '../types';
import { NavigationProps } from '../navigation/AppNavigator';
import Toast from '../components/Toast';

export default function PlantDetailScreen({ navigation, route }: NavigationProps<'PlantDetail'>) {
  const { plantId } = route.params;
  const [plant, setPlant] = useState<Plant | null>(null);
  const [logs, setLogs] = useState<CareLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as const });

  useEffect(() => {
    loadData();
  }, [plantId]);

  const loadData = async () => {
    try {
      const plants = await Storage.getPlants();
      const found = plants.find(p => p.id === plantId);
      if (found) {
        setPlant(found);
        const plantLogs = await Storage.getLogsForPlant(plantId);
        setLogs(plantLogs);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Plant',
      'Are you sure you want to delete this plant? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            await Storage.deletePlant(plantId);
            setToast({ visible: true, message: 'Plant deleted successfully', type: 'success' });
            setTimeout(() => navigation.goBack(), 1000);
          }
        },
      ]
    );
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'water': return 'water';
      case 'fertilize': return 'leaf';
      case 'prune': return 'cut';
      case 'repot': return 'albums';
      case 'mist': return 'cloudy';
      default: return 'leaf';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#f97316" />
        </View>
      </SafeAreaView>
    );
  }

  if (!plant) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Plant not found</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backLink}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInUp} style={styles.header}>
          {plant.image ? (
            <Image source={{ uri: plant.image }} style={styles.headerImage} />
          ) : (
            <View style={[styles.headerImage, styles.headerPlaceholder]}>
              <Ionicons name="leaf" size={64} color="#f97316" />
            </View>
          )}
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={24} color="#ef4444" />
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.content}>
          <Animated.View entering={FadeInUp.delay(100)}>
            <Text style={styles.name}>{plant.name}</Text>
            <Text style={styles.species}>{plant.species}</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(150)} style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Ionicons name="water" size={24} color="#3b82f6" />
              <Text style={styles.statValue}>{plant.waterAmount}ml</Text>
              <Text style={styles.statLabel}>Water</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="sunny" size={24} color="#f59e0b" />
              <Text style={styles.statValue}>{plant.lightRequirement}</Text>
              <Text style={styles.statLabel}>Light</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="cloud" size={24} color="#6b7280" />
              <Text style={styles.statValue}>{plant.humidity}</Text>
              <Text style={styles.statLabel}>Humidity</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200)} style={styles.section}>
            <Text style={styles.sectionTitle}>Care Instructions</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Ionicons name="resize" size={20} color="#6b7280" />
                <Text style={styles.infoText}>Pot: {plant.potDiameter}cm × {plant.potHeight}cm</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="flask" size={20} color="#6b7280" />
                <Text style={styles.infoText}>Fertilizer: {plant.fertilizerRatio}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="warning" size={20} color={plant.toxicity === 'pet-safe' ? '#22c55e' : '#ef4444'} />
                <Text style={[styles.infoText, { color: plant.toxicity === 'pet-safe' ? '#22c55e' : '#ef4444' }]}>
                  {plant.toxicity.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(250)} style={styles.section}>
            <View style={styles.logsHeader}>
              <Text style={styles.sectionTitle}>Care History</Text>
              <Text style={styles.logCount}>{logs.length} entries</Text>
            </View>
            
            {logs.length === 0 ? (
              <View style={styles.emptyLogs}>
                <Text style={styles.emptyLogsText}>No care logs yet</Text>
              </View>
            ) : (
              logs.map((log, index) => (
                <Animated.View entering={FadeInUp.delay(300 + index * 50)} key={log.id} style={styles.logCard}>
                  <View style={styles.logIcon}>
                    <Ionicons name={getActionIcon(log.action) as any} size={20} color="#f97316" />
                  </View>
                  <View style={styles.logContent}>
                    <Text style={styles.logAction}>{log.action.charAt(0).toUpperCase() + log.action.slice(1)}</Text>
                    <Text style={styles.logDate}>{new Date(log.date).toLocaleDateString()}</Text>
                    {log.notes && <Text style={styles.logNotes}>{log.notes}</Text>}
                    {log.fertilizerAmount && (
                      <Text style={styles.logDetail}>Fertilizer: {log.fertilizerAmount}ml</Text>
                    )}
                  </View>
                  {log.photo && (
                    <Image source={{ uri: log.photo }} style={styles.logImage} />
                  )}
                </Animated.View>
              ))
            )}
          </Animated.View>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          onPress={() => navigation.navigate('CareLog', { plantId })} 
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#fb923c', '#fb7185']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.actionButton}
          >
            <Ionicons name="add" size={20} color="white" />
            <Text style={styles.actionButtonText}>Add Care Log</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 8,
  },
  backLink: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    color: '#f97316',
  },
  header: {
    position: 'relative',
    height: 280,
  },
  headerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  headerPlaceholder: {
    backgroundColor: '#fef3e2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  deleteButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  content: {
    padding: 24,
    marginTop: -40,
    backgroundColor: '#FAF9F6',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  name: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 28,
    color: '#111827',
    marginBottom: 4,
  },
  species: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 16,
    color: '#6b7280',
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  statValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 14,
    color: '#111827',
    marginTop: 8,
    textAlign: 'center',
  },
  statLabel: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 18,
    color: '#111827',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: '#374151',
  },
  logsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  logCount: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: '#9ca3af',
  },
  emptyLogs: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  emptyLogsText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: '#9ca3af',
  },
  logCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    alignItems: 'flex-start',
  },
  logIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff7ed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logContent: {
    flex: 1,
  },
  logAction: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    color: '#111827',
  },
  logDate: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  logNotes: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  logDetail: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: '#f97316',
    marginTop: 4,
  },
  logImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginLeft: 8,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#FAF9F6',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingVertical: 16,
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  actionButtonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 16,
    color: 'white',
  },
});