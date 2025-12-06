import { Run, Scenario, ModelConfig, Metrics, Summary } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8005';

/**
 * Parse error response from API and return user-friendly message
 */
function parseErrorMessage(errorData: any, defaultMessage: string): string {
  if (typeof errorData.detail === 'string') {
    return errorData.detail;
  } else if (Array.isArray(errorData.detail)) {
    // Pydantic validation errors are arrays of error objects
    return errorData.detail.map((err: any) => err.msg).join(', ');
  }
  return defaultMessage;
}

export const api = {
  // Runs
  async getRuns(): Promise<Run[]> {
    const res = await fetch(`${API_URL}/run`);
    if (!res.ok) throw new Error('Failed to fetch runs');
    return res.json();
  },

  async getRun(runId: string): Promise<Run> {
    const res = await fetch(`${API_URL}/run/${runId}`);
    if (!res.ok) throw new Error('Failed to fetch run');
    return res.json();
  },

  async createRun(data: { scenario_id: string; test_case_id: string; model_config_id: string }): Promise<Run> {
    const res = await fetch(`${API_URL}/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create run');
    return res.json();
  },

  // Scenarios
  async getScenarios(): Promise<Scenario[]> {
    const res = await fetch(`${API_URL}/scenarios`);
    if (!res.ok) throw new Error('Failed to fetch scenarios');
    return res.json();
  },

  async getScenario(scenarioId: string): Promise<Scenario> {
    const res = await fetch(`${API_URL}/scenarios/${scenarioId}`);
    if (!res.ok) throw new Error('Failed to fetch scenario');
    return res.json();
  },

  async createScenario(data: { scenario_id: string; name: string; description: string; test_cases?: any[] }): Promise<Scenario> {
    const res = await fetch(`${API_URL}/scenarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(parseErrorMessage(errorData, 'Failed to create scenario'));
    }
    return res.json();
  },

  async updateScenario(scenarioId: string, updates: { name?: string; description?: string }): Promise<Scenario> {
    const res = await fetch(`${API_URL}/scenarios/${scenarioId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(parseErrorMessage(errorData, 'Failed to update scenario'));
    }
    return res.json();
  },

  async deleteScenario(scenarioId: string): Promise<void> {
    const res = await fetch(`${API_URL}/scenarios/${scenarioId}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(parseErrorMessage(errorData, 'Failed to delete scenario'));
    }
  },

  // Test Cases
  async createTestCase(scenarioId: string, data: { test_case_id: string; question: string; expected_answer: string; context?: string[]; metadata?: any }): Promise<Scenario> {
    const res = await fetch(`${API_URL}/scenarios/${scenarioId}/test-cases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(parseErrorMessage(errorData, 'Failed to create test case'));
    }
    return res.json();
  },

  async updateTestCase(scenarioId: string, testCaseId: string, updates: { question?: string; expected_answer?: string; context?: string[]; metadata?: any }): Promise<any> {
    const res = await fetch(`${API_URL}/scenarios/${scenarioId}/test-cases/${testCaseId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(parseErrorMessage(errorData, 'Failed to update test case'));
    }
    return res.json();
  },

  async deleteTestCase(scenarioId: string, testCaseId: string): Promise<void> {
    const res = await fetch(`${API_URL}/scenarios/${scenarioId}/test-cases/${testCaseId}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(parseErrorMessage(errorData, 'Failed to delete test case'));
    }
  },

  // Model Configs
  async getConfigs(): Promise<ModelConfig[]> {
    const res = await fetch(`${API_URL}/configs`);
    if (!res.ok) throw new Error('Failed to fetch configs');
    return res.json();
  },

  async getConfig(configId: string): Promise<ModelConfig> {
    const res = await fetch(`${API_URL}/configs/${configId}`);
    if (!res.ok) throw new Error('Failed to fetch config');
    return res.json();
  },

  async updateConfigParameters(configId: string, parameters: { temperature?: number; max_tokens?: number; top_p?: number }): Promise<ModelConfig> {
    const res = await fetch(`${API_URL}/configs/${configId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parameters),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(parseErrorMessage(errorData, 'Failed to update config'));
    }
    return res.json();
  },

  // Metrics
  async getMetrics(runId: string): Promise<Metrics> {
    const res = await fetch(`${API_URL}/metrics/${runId}`);
    if (!res.ok) throw new Error('Failed to fetch metrics');
    return res.json();
  },

  async getAllMetrics(): Promise<Metrics[]> {
    const res = await fetch(`${API_URL}/metrics`);
    if (!res.ok) throw new Error('Failed to fetch all metrics');
    return res.json();
  },

  // Summary
  async getSummary(): Promise<Summary> {
    const res = await fetch(`${API_URL}/summary`);
    if (!res.ok) throw new Error('Failed to fetch summary');
    return res.json();
  },
};
