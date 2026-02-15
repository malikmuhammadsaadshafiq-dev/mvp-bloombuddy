import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Storage } from '../utils/storage';
import { CareLog, CareAction } from '../types';
import { NavigationProps } from '../navigation/AppNavigator';
import { v4 as uuidv4 } from 'uuid';

const actions: { value: CareAction; label: string; icon: string }[] = [
  { value: 'water', label: 'Water', icon: 'water' },
  { value: 'fertilize', label: 'Fertilize', icon: 'leaf' },
  { value: 'mist', label: 'Mist', icon: 'cloudy' },
  { value: 'prune', label: 'Prune', icon: 'cut' },
  { value: 'repot', label: 'Repot', icon: 'albums' },
];

export default function CareLogScreen({ navigation, route }: NavigationProps<'CareLog'>) {
  const { plantId } = route.params;
  const [selectedAction, setSelectedAction] = useState<CareAction>('water');
  const [notes, setNotes] = useState('');
  const [fertilizerAmount, setFertilizerAmount] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!selectedAction) {
      Alert.alert('Error', 'Please select an action');
      return;
    }

    setLoading(true);
    try {
      const newLog: CareLog = {
        id: uuidv4(),
        plantId,
        date: new Date().toISOString(),
        action: selectedAction,
        notes: notes.trim(),
        photo: image || undefined,
        fertilizerAmount: selectedAction === 'fertilize' && fertilizerAmount ? Number(fertilizerAmount) : undefined,
      };

      await Storage.addLog(newLog);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save care log');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Animated.View entering={FadeInUp.delay(100)}>
          <Text style={styles.label}>Action Type</Text>
          <View style={styles.actionsGrid}>
            {actions.map((action) => (
              <TouchableOpacity
                key={action.value}
                style={[styles.actionButton, selectedAction === action.value && styles.actionActive]}
                onPress={() => setSelectedAction(action.value)}
              >
                <Ionicons 
                  name={action.icon as any} 
                  size={24} 
                  color={selectedAction === action.value ? '#f97316' : '#6b7280'} 
                />
                <Text style={[styles.actionText, selectedAction === action.value && styles.actionTextActive]}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {selectedAction === 'fertilize' && (
          <Animated.View entering={FadeInUp} style={styles.section}>
            <Text style={styles.label}>Fertilizer Amount (ml)</Text>
            <TextInput
              style={styles.input}
              value={fertilizerAmount}
              onChangeText={setFertilizerAmount}
              keyboardType="decimal-pad"
              placeholder="e.g. 5"
              placeholderTextColor="#9ca3af"
            />
          </Animated.View>
        )}

        <Animated.View entering={FadeInUp.delay(150)} style={styles.section}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="How is the plant looking? Any observations?"
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200)} style={styles.section}>
          <Text style={styles.label}>Photo (Optional)</Text>
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            {image ? (
              <Image source={{ uri: image }} style={styles.image} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera" size={32} color="#f97316" />
                <Text style={styles.imageText}>Add Progress Photo</Text>
              </View>
            )}
          </TouchableOpacity>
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
              <Text style={styles.saveButtonText}>Save Log</Text>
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
  content: {
    padding: 16,
  },
  label: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    color: '#374151',
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  actionButton: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  actionActive: {
    borderColor: '#f97316',
    backgroundColor: '#fff7ed',
  },
  actionText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: '#6b7280',
    marginTop: 6,
  },
  actionTextActive: {
    color: '#f97316',
  },
  section: {
    marginTop: 24,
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
  textArea: {
    height: 100,
    paddingTop: 14,
  },
  imagePicker: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    backgroundColor: 'white',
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
    fontSize: 14,
    color: '#f97316',
    marginTop: 8,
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