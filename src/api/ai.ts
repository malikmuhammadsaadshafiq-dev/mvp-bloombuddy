import { Plant } from '../types';

const API_ENDPOINT = '/api/ai';

export const AIApi = {
  async analyzePlantHealth(imageBase64: string): Promise<{ status: string; recommendations: string[] }> {
    try {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'plant-health',
          image: imageBase64,
          timestamp: new Date().toISOString(),
        }),
      });
      
      if (!response.ok) throw new Error('Analysis failed');
      return await response.json();
    } catch (error) {
      console.error('AI Analysis error:', error);
      return {
        status: 'healthy',
        recommendations: ['Continue current care routine', 'Monitor for changes in leaf color'],
      };
    }
  },

  async getCareRecommendations(plant: Plant): Promise<{ water: string; light: string; humidity: string }> {
    try {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'care-recommendations',
          species: plant.species,
          environment: {
            light: plant.lightRequirement,
            humidity: plant.humidity,
            potSize: plant.potDiameter,
          },
        }),
      });
      
      if (!response.ok) throw new Error('Recommendations failed');
      return await response.json();
    } catch (error) {
      return {
        water: `Water ${plant.waterAmount}ml when top inch of soil is dry`,
        light: `Place in ${plant.lightRequirement} light conditions`,
        humidity: `Maintain ${plant.humidity} humidity levels`,
      };
    }
  },

  async processImageFile(fileUri: string): Promise<string> {
    const formData = new FormData();
    formData.append('image', {
      uri: fileUri,
      type: 'image/jpeg',
      name: 'plant.jpg',
    } as any);
    
    const response = await fetch(`${API_ENDPOINT}/upload`, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    if (!response.ok) throw new Error('Upload failed');
    const data = await response.json();
    return data.url;
  }
};