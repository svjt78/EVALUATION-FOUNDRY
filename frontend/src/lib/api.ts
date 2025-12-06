import { Run, Scenario, ModelConfig, Metrics, Summary } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8005';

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
      throw new Error(errorData.detail || 'Failed to update config');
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
