import AsyncStorage from '@react-native-async-storage/async-storage';
import { Plant, CareLog } from '../types';

const PLANTS_KEY = '@bloombuddy_plants';
const LOGS_KEY = '@bloombuddy_logs';

export const Storage = {
  async getPlants(): Promise<Plant[]> {
    try {
      const data = await AsyncStorage.getItem(PLANTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading plants:', error);
      return [];
    }
  },

  async savePlants(plants: Plant[]): Promise<void> {
    try {
      await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(plants));
    } catch (error) {
      console.error('Error saving plants:', error);
    }
  },

  async addPlant(plant: Plant): Promise<void> {
    const plants = await this.getPlants();
    plants.push(plant);
    await this.savePlants(plants);
  },

  async deletePlant(id: string): Promise<void> {
    const plants = await this.getPlants();
    const filtered = plants.filter(p => p.id !== id);
    await this.savePlants(filtered);
    const logs = await this.getLogs();
    const filteredLogs = logs.filter(l => l.plantId !== id);
    await this.saveLogs(filteredLogs);
  },

  async getLogs(): Promise<CareLog[]> {
    try {
      const data = await AsyncStorage.getItem(LOGS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading logs:', error);
      return [];
    }
  },

  async saveLogs(logs: CareLog[]): Promise<void> {
    try {
      await AsyncStorage.setItem(LOGS_KEY, JSON.stringify(logs));
    } catch (error) {
      console.error('Error saving logs:', error);
    }
  },

  async addLog(log: CareLog): Promise<void> {
    const logs = await this.getLogs();
    logs.push(log);
    await this.saveLogs(logs);
  },

  async getLogsForPlant(plantId: string): Promise<CareLog[]> {
    const logs = await this.getLogs();
    return logs.filter(l => l.plantId === plantId).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  },

  async initializeDemoData(): Promise<void> {
    const existing = await this.getPlants();
    if (existing.length === 0) {
      const { dummyPlants, dummyLogs } = require('../constants/dummyData');
      await this.savePlants(dummyPlants);
      await this.saveLogs(dummyLogs);
    }
  }
};