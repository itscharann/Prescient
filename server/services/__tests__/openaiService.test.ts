
import { analyzeHealthData } from '../openaiService';

describe('OpenAI Service', () => {
  test('should analyze health data successfully', async () => {
    const mockHealthData = "Blood Pressure: 120/80, Cholesterol: 180";
    const result = await analyzeHealthData(mockHealthData);
    
    expect(result).toBeDefined();
    expect(result.analysis).toBeDefined();
    expect(result.communities).toBeDefined();
  });

  test('should handle empty input', async () => {
    const result = await analyzeHealthData("");
    expect(result).toBeDefined();
  });
});
