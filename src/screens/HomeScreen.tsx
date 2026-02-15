import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn } from 'react-native-reanimated';
import PlantCard from '../components/PlantCard';
import EmptyState from '../components/EmptyState';
import FilterModal from '../components/FilterModal';
import Toast from '../components/Toast';
import { Storage } from '../utils/storage';
import { Plant, FilterOptions } from '../types';
import { NavigationProps } from '../navigation/AppNavigator';

export default function HomeScreen({ navigation }: NavigationProps<'Home'>) {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [filteredPlants, setFilteredPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterOptions>({});
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as const });

  const loadPlants = useCallback(async () => {
    try {
      await Storage.initializeDemoData();
      const data = await Storage.getPlants();
      setPlants(data);
      applyFilters(data, activeFilters);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeFilters]);

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadPlants);
    return unsubscribe;
  }, [navigation, loadPlants]);

  const applyFilters = (data: Plant[], filters: FilterOptions) => {
    let result = [...data];
    
    if (filters.light && filters.light.length > 0) {
      result = result.filter(p => filters.light?.includes(p.lightRequirement));
    }
    if (filters.humidity && filters.humidity.length > 0) {
      result = result.filter(p => filters.humidity?.includes(p.humidity));
    }
    if (filters.toxicity && filters.toxicity.length > 0) {
      result = result.filter(p => filters.toxicity?.includes(p.toxicity));
    }
    
    setFilteredPlants(result);
  };

  const handleApplyFilters = (filters: FilterOptions) => {
    setActiveFilters(filters);
    applyFilters(plants, filters);
    const count = Object.values(filters).flat().length;
    if (count > 0) {
      setToast({ visible: true, message: `Filtered by ${count} criteria`, type: 'success' });
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPlants();
  };

  const activeFilterCount = Object.values(activeFilters).flat().length;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#f97316" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning,</Text>
          <Text style={styles.title}>Your Garden</Text>
        </View>
        <TouchableOpacity 
          style={styles.filterButton} 
          onPress={() => setFilterVisible(true)}
        >
          <Ionicons name="filter" size={20} color={activeFilterCount > 0 ? '#f97316' : '#6b7280'} />
          {activeFilterCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {plants.length === 0 ? (
        <EmptyState
          icon="leaf-outline"
          title="No plants yet"
          message="Start your indoor garden by adding your first plant. We'll help you calculate exact water and fertilizer needs."
          buttonText="Add your first plant"
          onPress={() => navigation.navigate('AddPlant', {})}
        />
      ) : (
        <FlatList
          data={filteredPlants}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <PlantCard
              plant={item}
              index={index}
              onPress={() => navigation.navigate('PlantDetail', { plantId: item.id })}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#f97316" />
          }
          ListEmptyComponent={
            <View style={styles.emptyFilter}>
              <Ionicons name="search" size={48} color="#d1d5db" />
              <Text style={styles.emptyFilterText}>No plants match your filters</Text>
              <TouchableOpacity onPress={() => handleApplyFilters({})}>
                <Text style={styles.clearFilterText}>Clear filters</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      <Animated.View entering={FadeIn} style={styles.fabContainer}>
        <TouchableOpacity 
          onPress={() => navigation.navigate('AddPlant', {})}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#fb923c', '#fb7185']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.fab}
          >
            <Ionicons name="add" size={28} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <FilterModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        filters={activeFilters}
        onApplyFilters={handleApplyFilters}
      />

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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    color: '#6b7280',
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 28,
    color: '#111827',
    marginTop: 2,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#f97316',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FAF9F6',
  },
  badgeText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 11,
    color: 'white',
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  fabContainer: {
    position: 'absolute',
    right: 24,
    bottom: 24,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  emptyFilter: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyFilterText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: '#6b7280',
    marginTop: 12,
  },
  clearFilterText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    color: '#f97316',
    marginTop: 8,
  },
});