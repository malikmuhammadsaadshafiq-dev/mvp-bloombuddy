import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Storage } from '../utils/storage';
import { Plant, LightRequirement, HumidityLevel, ToxicityLevel } from '../types';
import { NavigationProps } from '../navigation/AppNavigator';
import { v4 as uuidv4 } from 'uuid';

const lightOptions: { value: LightRequirement; label: string; icon: string }[] = [
  { value: 'low', label: 'Low Light', icon: 'cloud' },
  { value: 'medium', label: 'Medium', icon: 'cloudy' },
  { value: 'bright', label: 'Bright Indirect', icon: 'sunny' },
  { value: 'direct', label: 'Direct Sun', icon: 'sunny' },
];

const humidityOptions: { value: HumidityLevel; label: string }[] = [
  { value: 'low', label: 'Low <40%' },
  { value: 'medium', label: 'Medium 40-60%' },
  { value: 'high', label: 'High >60%' },
];

const toxicityOptions: { value: ToxicityLevel; label: string }[] = [
  { value: 'pet-safe', label: 'Pet Safe' },
  { value: 'toxic-to-pets', label: 'Toxic to Pets' },
  { value: 'toxic-to-humans', label: 'Toxic to Humans' },
];

export default function AddPlantScreen({ navigation }: NavigationProps<'AddPlant'>) {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [potDiameter, setPotDiameter] = useState('');
  const [potHeight, setPotHeight] = useState('');
  const [light, setLight] = useState<LightRequirement>('medium');
  const [humidity, setHumidity] = useState<HumidityLevel>('medium');
  const [toxicity, setToxicity] = useState<ToxicityLevel>('pet-safe');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const calculateWater = (d: number, h: number) => {
    const radius = d / 2;
    const volume = Math.PI * radius * radius * h;
    return Math.round(volume * 0.2);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to add photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
    }
  };

  const validate = () => {
    const newErrors: Record<string, boolean> = {};
    if (!name.trim()) newErrors.name = true;
    if (!species.trim()) newErrors.species = true;
    if (!potDiameter || isNaN(Number(potDiameter))) newErrors.diameter = true;
    if (!potHeight || isNaN(Number(potHeight))) newErrors.height = true;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      Alert.alert('Validation Error', 'Please fill in all required fields correctly');
      return;
    }

    setLoading(true);
    try {
      const diameter = Number(potDiameter);
      const height = Number(potHeight);
      const waterAmount = calculateWater(diameter, height);
      
      const newPlant: Plant = {
        id: uuidv4(),
        name: name.trim(),
        species: species.trim(),
        potDiameter: diameter,
        potHeight: height,
        lightRequirement: light,
        humidity,
        toxicity,
        image: image || undefined,
        dateAdded: new Date().toISOString(),
        waterAmount,
        fertilizerRatio: '5ml per L',
      };

      await Storage.addPlant(newPlant);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save plant');
    } finally {
      setLoading(false);
    }
  };

  const calculatedWater = potDiameter && potHeight ? calculateWater(Number(potDiameter), Number(potHeight)) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Animated.View entering={FadeInUp.delay(100)}>
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            {image ? (
              <Image source={{ uri: image }} style={styles.image} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera" size={32} color="#f97316" />
                <Text style={styles.imageText}>Add Photo</Text>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(150)} style={styles.section}>
          <Text style={styles.label}>Plant Name *</Text>
          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Monstera Deliciosa"
            placeholderTextColor="#9ca3af"
          />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200)} style={styles.section}>
          <Text style={styles.label}>Species *</Text>
          <TextInput
            style={[styles.input, errors.species && styles.inputError]}
            value={species}
            onChangeText={setSpecies}
            placeholder="e.g. Monstera deliciosa"
            placeholderTextColor="#9ca3af"
          />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(250)} style={styles.row}>
          <View style={[styles.section, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>Pot Diameter (cm) *</Text>
            <TextInput
              style={[styles.input, errors.diameter && styles.inputError]}
              value={potDiameter}
              onChangeText={setPotDiameter}
              keyboardType="decimal-pad"
              placeholder="20"
              placeholderTextColor="#9ca3af"
            />
          </View>
          <View style={[styles.section, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>Pot Height (cm) *</Text>
            <TextInput
              style={[styles.input, errors.height && styles.inputError]}
              value={potHeight}
              onChangeText={setPotHeight}
              keyboardType="decimal-pad"
              placeholder="20"
              placeholderTextColor="#9ca3af"
            />
          </View>
        </Animated.View>

        {calculatedWater > 0 && (
          <Animated.View entering={FadeInUp} style={styles.calculationCard}>
            <Ionicons name="water" size={20} color="#3b82f6" />
            <Text style={styles.calculationText}>
              Recommended water: <Text style={styles.calculationValue}>{calculatedWater}ml</Text>
            </Text>
          </Animated.View>
        )}

        <Animated.View entering={FadeInUp.delay(300)} style={styles.section}>
          <Text style={styles.label}>Light Requirements</Text>
          <View style={styles.optionsGrid}>
            {lightOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[styles.optionButton, light === option.value && styles.optionActive]}
                onPress={() => setLight(option.value)}
              >
                <Ionicons 
                  name={option.icon as any} 
                  size={16} 
                  color={light === option.value ? '#f97316' : '#6b7280'} 
                />
                <Text style={[styles.optionText, light === option.value && styles.optionTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(350)} style={styles.section}>
          <Text style={styles.label}>Humidity Needs</Text>
          <View style={styles.optionsRow}>
            {humidityOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[styles.chip, humidity === option.value && styles.chipActive]}
                onPress={() => setHumidity(option.value)}
              >
                <Text style={[styles.chipText, humidity === option.value && styles.chipTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400)} style={styles.section}>
          <Text style={styles.label}>Toxicity Level</Text>
          <View style={styles.optionsRow}>
            {toxicityOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[styles.chip, toxicity === option.value && styles.chipActive]}
                onPress={() => setToxicity(option.value)}
              >
                <Text style={[styles.chipText, toxicity === option.value && styles.chipTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity onPress={handleSave} disabled={loading} activeOpacity={0.8}>
          <LinearGradient
            colors={['#fb923c', '#fb7185']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.saveButtonText}>Save Plant</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  scrollContent: {
    padding: 16,
  },
  imagePicker: {
    width: 120,
    height: 120,
    borderRadius: 24,
    backgroundColor: 'white',
    alignSelf: 'center',
    marginBottom: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#f3f4f6',
    borderStyle: 'dashed',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fef3e2',
  },
  imageText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: '#f97316',
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  label: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 15,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  inputError: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  calculationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 8,
  },
  calculationText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: '#1e40af',
  },
  calculationValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    color: '#3b82f6',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    flex: 1,
    minWidth: '45%',
  },
  optionActive: {
    borderColor: '#f97316',
    backgroundColor: '#fff7ed',
  },
  optionText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: '#6b7280',
  },
  optionTextActive: {
    color: '#f97316',
  },
  chip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  chipActive: {
    borderColor: '#f97316',
    backgroundColor: '#fff7ed',
  },
  chipText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 13,
    color: '#6b7280',
  },
  chipTextActive: {
    color: '#f97316',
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
  saveButton: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 16,
    color: 'white',
  },
});