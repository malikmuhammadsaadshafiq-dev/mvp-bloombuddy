import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LightRequirement, HumidityLevel, ToxicityLevel, FilterOptions } from '../types';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterOptions;
  onApplyFilters: (filters: FilterOptions) => void;
}

const lightOptions: LightRequirement[] = ['low', 'medium', 'bright', 'direct'];
const humidityOptions: HumidityLevel[] = ['low', 'medium', 'high'];
const toxicityOptions: ToxicityLevel[] = ['pet-safe', 'toxic-to-pets', 'toxic-to-humans'];

export default function FilterModal({ visible, onClose, filters, onApplyFilters }: FilterModalProps) {
  const [localFilters, setLocalFilters] = React.useState<FilterOptions>(filters);

  const toggleArrayValue = <T extends string>(array: T[] | undefined, value: T): T[] => {
    if (!array) return [value];
    if (array.includes(value)) return array.filter(v => v !== value);
    return [...array, value];
  };

  const isSelected = (category: keyof FilterOptions, value: string) => {
    return localFilters[category]?.includes(value as any) || false;
  };

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const clearFilters = () => {
    setLocalFilters({});
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Filter Plants</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#111827" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Light Requirements</Text>
              <View style={styles.chipContainer}>
                {lightOptions.map(option => (
                  <TouchableOpacity
                    key={option}
                    style={[styles.chip, isSelected('light', option) && styles.chipActive]}
                    onPress={() => setLocalFilters({...localFilters, light: toggleArrayValue(localFilters.light, option)})}
                  >
                    <Text style={[styles.chipText, isSelected('light', option) && styles.chipTextActive]}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Humidity Needs</Text>
              <View style={styles.chipContainer}>
                {humidityOptions.map(option => (
                  <TouchableOpacity
                    key={option}
                    style={[styles.chip, isSelected('humidity', option) && styles.chipActive]}
                    onPress={() => setLocalFilters({...localFilters, humidity: toggleArrayValue(localFilters.humidity, option)})}
                  >
                    <Text style={[styles.chipText, isSelected('humidity', option) && styles.chipTextActive]}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Toxicity</Text>
              <View style={styles.chipContainer}>
                {toxicityOptions.map(option => (
                  <TouchableOpacity
                    key={option}
                    style={[styles.chip, isSelected('toxicity', option) && styles.chipActive]}
                    onPress={() => setLocalFilters({...localFilters, toxicity: toggleArrayValue(localFilters.toxicity, option)})}
                  >
                    <Text style={[styles.chipText, isSelected('toxicity', option) && styles.chipTextActive]}>
                      {option.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.clearButton} onPress={clearFilters}>
              <Text style={styles.clearText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
              <Text style={styles.applyText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#FAF9F6',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
    color: '#111827',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    color: '#374151',
    marginBottom: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  chipActive: {
    backgroundColor: '#f97316',
    borderColor: '#f97316',
  },
  chipText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 13,
    color: '#6b7280',
  },
  chipTextActive: {
    color: 'white',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  clearButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  clearText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    color: '#6b7280',
  },
  applyButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#f97316',
    alignItems: 'center',
  },
  applyText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    color: 'white',
  },
});