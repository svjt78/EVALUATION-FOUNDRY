'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Scenario, ModelConfig } from '@/types';

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [configs, setConfigs] = useState<ModelConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [runningTest, setRunningTest] = useState<string | null>(null);
  const [selectedConfig, setSelectedConfig] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [scenariosData, configsData] = await Promise.all([
        api.getScenarios(),
        api.getConfigs(),
      ]);
      setScenarios(scenariosData);
      setConfigs(configsData);
      if (configsData.length > 0) {
        setSelectedConfig(configsData[0].config_id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const runTest = async (scenarioId: string, testCaseId: string) => {
    if (!selectedConfig) {
      alert('Please select a model configuration');
      return;
    }

    const testKey = `${scenarioId}-${testCaseId}`;
    setRunningTest(testKey);

    try {
      await api.createRun({
        scenario_id: scenarioId,
        test_case_id: testCaseId,
        model_config_id: selectedConfig,
      });
      alert('Test run completed! View results in the Runs page.');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to run test');
    } finally {
      setRunningTest(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading scenarios...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Test Scenarios</h1>
          <p className="text-gray-500 mt-1">{scenarios.length} scenarios available</p>
        </div>
      </div>

      {/* Model Config Selection */}
      <div className="bg-white shadow rounded-lg p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Model Configuration
        </label>
        <select
          value={selectedConfig}
          onChange={(e) => setSelectedConfig(e.target.value)}
          className="block w-full md:w-96 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
        >
          {configs.map((config) => (
            <option key={config.config_id} value={config.config_id}>
              {config.name}
            </option>
          ))}
        </select>
      </div>

      {/* Scenarios List */}
      <div className="space-y-6">
        {scenarios.map((scenario) => (
          <div key={scenario.scenario_id} className="bg-white shadow rounded-lg p-6">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-900">{scenario.name}</h2>
              <p className="text-gray-600 mt-1">{scenario.description}</p>
            </div>

            {/* Test Cases */}
            <div className="space-y-3">
              {scenario.test_cases.map((testCase) => {
                const testKey = `${scenario.scenario_id}-${testCase.test_case_id}`;
                const isRunning = runningTest === testKey;

                return (
                  <div
                    key={testCase.test_case_id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-gray-900">
                          {testCase.test_case_id}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          <span className="font-medium">Q:</span> {testCase.question}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          <span className="font-medium">Expected:</span> {testCase.expected_answer}
                        </p>
                        {testCase.context && testCase.context.length > 0 && (
                          <p className="text-xs text-gray-500 mt-2">
                            {testCase.context.length} context document(s) available
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => runTest(scenario.scenario_id, testCase.test_case_id)}
                        disabled={isRunning}
                        className={`ml-4 px-4 py-2 rounded-lg font-medium transition ${
                          isRunning
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-primary-600 text-white hover:bg-primary-700'
                        }`}
                      >
                        {isRunning ? 'Running...' : 'Run Test'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
