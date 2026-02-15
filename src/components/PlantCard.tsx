import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Plant } from '../types';

interface PlantCardProps {
  plant: Plant;
  index: number;
  onPress: () => void;
}

export default function PlantCard({ plant, index, onPress }: PlantCardProps) {
  const getLightIcon = () => {
    switch (plant.lightRequirement) {
      case 'low': return 'cloud';
      case 'medium': return 'cloudy';
      case 'bright': return 'sunny';
      case 'direct': return 'sunny';
      default: return 'sunny';
    }
  };

  return (
    <Animated.View entering={FadeInUp.delay(index * 100).duration(400)}>
      <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
        <View style={styles.imageContainer}>
          {plant.image ? (
            <Image source={{ uri: plant.image }} style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="leaf" size={32} color="#f97316" />
            </View>
          )}
        </View>
        
        <View style={styles.content}>
          <Text style={styles.name} numberOfLines={1}>{plant.name}</Text>
          <Text style={styles.species} numberOfLines={1}>{plant.species}</Text>
          
          <View style={styles.details}>
            <View style={styles.detailItem}>
              <Ionicons name="water" size={14} color="#3b82f6" />
              <Text style={styles.detailText}>{plant.waterAmount}ml</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name={getLightIcon() as any} size={14} color="#f59e0b" />
              <Text style={styles.detailText}>{plant.lightRequirement}</Text>
            </View>
          </View>
          
          {plant.toxicity !== 'pet-safe' && (
            <View style={styles.warningBadge}>
              <Ionicons name="warning" size={10} color="#ef4444" />
              <Text style={styles.warningText}>{plant.toxicity === 'toxic-to-pets' ? 'Pet toxic' : 'Toxic'}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 24,
    marginBottom: 12,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 30,
    elevation: 8,
  },
  imageContainer: {
    width: 100,
    height: 100,
    backgroundColor: '#f3f4f6',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fef3e2',
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  name: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 16,
    color: '#111827',
    marginBottom: 2,
  },
  species: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  details: {
    flexDirection: 'row',
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: '#374151',
  },
  warningBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  warningText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 10,
    color: '#ef4444',
  },
});