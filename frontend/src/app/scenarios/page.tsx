'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Scenario, ModelConfig } from '@/types';

interface ScenarioFormData {
  scenario_id: string;
  name: string;
  description: string;
}

interface TestCaseFormData {
  test_case_id: string;
  question: string;
  expected_answer: string;
  context: string;
}

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [configs, setConfigs] = useState<ModelConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [runningTest, setRunningTest] = useState<string | null>(null);
  const [selectedConfig, setSelectedConfig] = useState<string>('');

  // Modal states
  const [showScenarioModal, setShowScenarioModal] = useState(false);
  const [editingScenario, setEditingScenario] = useState<Scenario | null>(null);
  const [showTestCaseModal, setShowTestCaseModal] = useState(false);
  const [editingTestCase, setEditingTestCase] = useState<{ scenarioId: string; testCase: any } | null>(null);
  const [addingTestCaseToScenario, setAddingTestCaseToScenario] = useState<string | null>(null);

  // Form states
  const [scenarioForm, setScenarioForm] = useState<ScenarioFormData>({
    scenario_id: '',
    name: '',
    description: '',
  });
  const [testCaseForm, setTestCaseForm] = useState<TestCaseFormData>({
    test_case_id: '',
    question: '',
    expected_answer: '',
    context: '',
  });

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

  // Scenario CRUD handlers
  const openCreateScenarioModal = () => {
    setScenarioForm({ scenario_id: '', name: '', description: '' });
    setEditingScenario(null);
    setShowScenarioModal(true);
  };

  const openEditScenarioModal = (scenario: Scenario) => {
    setScenarioForm({
      scenario_id: scenario.scenario_id,
      name: scenario.name,
      description: scenario.description,
    });
    setEditingScenario(scenario);
    setShowScenarioModal(true);
  };

  const handleSaveScenario = async () => {
    try {
      if (editingScenario) {
        // Update existing scenario
        await api.updateScenario(editingScenario.scenario_id, {
          name: scenarioForm.name,
          description: scenarioForm.description,
        });
        alert('Scenario updated successfully!');
      } else {
        // Create new scenario
        await api.createScenario({
          scenario_id: scenarioForm.scenario_id,
          name: scenarioForm.name,
          description: scenarioForm.description,
          test_cases: [],
        });
        alert('Scenario created successfully!');
      }
      setShowScenarioModal(false);
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save scenario');
    }
  };

  const handleDeleteScenario = async (scenarioId: string) => {
    if (!confirm('Are you sure you want to delete this scenario? This will also delete all test cases within it.')) {
      return;
    }

    try {
      await api.deleteScenario(scenarioId);
      alert('Scenario deleted successfully!');
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete scenario');
    }
  };

  // Test Case CRUD handlers
  const openCreateTestCaseModal = (scenarioId: string) => {
    setTestCaseForm({
      test_case_id: '',
      question: '',
      expected_answer: '',
      context: '',
    });
    setEditingTestCase(null);
    setAddingTestCaseToScenario(scenarioId);
    setShowTestCaseModal(true);
  };

  const openEditTestCaseModal = (scenarioId: string, testCase: any) => {
    setTestCaseForm({
      test_case_id: testCase.test_case_id,
      question: testCase.question,
      expected_answer: testCase.expected_answer,
      context: testCase.context ? testCase.context.join('\n---\n') : '',
    });
    setEditingTestCase({ scenarioId, testCase });
    setAddingTestCaseToScenario(null);
    setShowTestCaseModal(true);
  };

  const handleSaveTestCase = async () => {
    try {
      const contextArray = testCaseForm.context
        ? testCaseForm.context.split('\n---\n').map(c => c.trim()).filter(c => c.length > 0)
        : undefined;

      if (editingTestCase) {
        // Update existing test case
        await api.updateTestCase(
          editingTestCase.scenarioId,
          editingTestCase.testCase.test_case_id,
          {
            question: testCaseForm.question,
            expected_answer: testCaseForm.expected_answer,
            context: contextArray,
          }
        );
        alert('Test case updated successfully!');
      } else if (addingTestCaseToScenario) {
        // Create new test case
        await api.createTestCase(addingTestCaseToScenario, {
          test_case_id: testCaseForm.test_case_id,
          question: testCaseForm.question,
          expected_answer: testCaseForm.expected_answer,
          context: contextArray,
        });
        alert('Test case created successfully!');
      }
      setShowTestCaseModal(false);
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save test case');
    }
  };

  const handleDeleteTestCase = async (scenarioId: string, testCaseId: string) => {
    if (!confirm('Are you sure you want to delete this test case?')) {
      return;
    }

    try {
      await api.deleteTestCase(scenarioId, testCaseId);
      alert('Test case deleted successfully!');
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete test case');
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
        <button
          onClick={openCreateScenarioModal}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
        >
          Add Scenario
        </button>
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
            <div className="mb-4 flex justify-between items-start">
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900">{scenario.name}</h2>
                <p className="text-gray-600 mt-1">{scenario.description}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openEditScenarioModal(scenario)}
                  className="text-blue-600 hover:text-blue-800 px-3 py-1 rounded border border-blue-600 hover:bg-blue-50 transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteScenario(scenario.scenario_id)}
                  className="text-red-600 hover:text-red-800 px-3 py-1 rounded border border-red-600 hover:bg-red-50 transition"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Add Test Case Button */}
            <div className="mb-3">
              <button
                onClick={() => openCreateTestCaseModal(scenario.scenario_id)}
                className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition"
              >
                Add Test Case
              </button>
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
                      <div className="ml-4 flex flex-col gap-2">
                        <button
                          onClick={() => runTest(scenario.scenario_id, testCase.test_case_id)}
                          disabled={isRunning}
                          className={`px-4 py-2 rounded-lg font-medium transition ${
                            isRunning
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              : 'bg-primary-600 text-white hover:bg-primary-700'
                          }`}
                        >
                          {isRunning ? 'Running...' : 'Run Test'}
                        </button>
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEditTestCaseModal(scenario.scenario_id, testCase)}
                            className="text-sm text-blue-600 hover:text-blue-800 px-2 py-1 rounded border border-blue-600 hover:bg-blue-50 transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteTestCase(scenario.scenario_id, testCase.test_case_id)}
                            className="text-sm text-red-600 hover:text-red-800 px-2 py-1 rounded border border-red-600 hover:bg-red-50 transition"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Scenario Modal */}
      {showScenarioModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingScenario ? 'Edit Scenario' : 'Create Scenario'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scenario ID
                </label>
                <input
                  type="text"
                  value={scenarioForm.scenario_id}
                  onChange={(e) => setScenarioForm({ ...scenarioForm, scenario_id: e.target.value })}
                  disabled={!!editingScenario}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100"
                  placeholder="e.g., policy_qa"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={scenarioForm.name}
                  onChange={(e) => setScenarioForm({ ...scenarioForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="e.g., Insurance Policy Q&A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={scenarioForm.description}
                  onChange={(e) => setScenarioForm({ ...scenarioForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Describe what this scenario tests..."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSaveScenario}
                className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
              >
                Save
              </button>
              <button
                onClick={() => setShowScenarioModal(false)}
                className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Test Case Modal */}
      {showTestCaseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingTestCase ? 'Edit Test Case' : 'Create Test Case'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Test Case ID
                </label>
                <input
                  type="text"
                  value={testCaseForm.test_case_id}
                  onChange={(e) => setTestCaseForm({ ...testCaseForm, test_case_id: e.target.value })}
                  disabled={!!editingTestCase}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100"
                  placeholder="e.g., TC_001"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Question
                </label>
                <textarea
                  value={testCaseForm.question}
                  onChange={(e) => setTestCaseForm({ ...testCaseForm, question: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter the question..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Answer
                </label>
                <textarea
                  value={testCaseForm.expected_answer}
                  onChange={(e) => setTestCaseForm({ ...testCaseForm, expected_answer: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter the expected answer..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Context Documents (Optional)
                </label>
                <p className="text-xs text-gray-500 mb-2">
                  Separate multiple context documents with ---
                </p>
                <textarea
                  value={testCaseForm.context}
                  onChange={(e) => setTestCaseForm({ ...testCaseForm, context: e.target.value })}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Context document 1&#10;---&#10;Context document 2&#10;---&#10;Context document 3"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSaveTestCase}
                className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
              >
                Save
              </button>
              <button
                onClick={() => setShowTestCaseModal(false)}
                className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
