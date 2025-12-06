'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { ModelConfig } from '@/types';

interface EditModalProps {
  config: ModelConfig;
  isOpen: boolean;
  onClose: () => void;
  onSave: (configId: string, parameters: { temperature?: number; max_tokens?: number; top_p?: number }) => void;
}

function EditModal({ config, isOpen, onClose, onSave }: EditModalProps) {
  const [temperature, setTemperature] = useState(config.parameters?.temperature?.toString() || '');
  const [maxTokens, setMaxTokens] = useState(config.parameters?.max_tokens?.toString() || '');
  const [topP, setTopP] = useState(config.parameters?.top_p?.toString() || '');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTemperature(config.parameters?.temperature?.toString() || '');
      setMaxTokens(config.parameters?.max_tokens?.toString() || '');
      setTopP(config.parameters?.top_p?.toString() || '');
      setErrors({});
    }
  }, [isOpen, config]);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (temperature !== '') {
      const temp = parseFloat(temperature);
      if (isNaN(temp) || temp < 0 || temp > 2) {
        newErrors.temperature = 'Temperature must be between 0 and 2';
      }
    }

    if (maxTokens !== '') {
      const tokens = parseInt(maxTokens);
      if (isNaN(tokens) || tokens <= 0) {
        newErrors.max_tokens = 'Max tokens must be a positive number';
      }
    }

    if (topP !== '') {
      const tp = parseFloat(topP);
      if (isNaN(tp) || tp < 0 || tp > 1) {
        newErrors.top_p = 'Top P must be between 0 and 1';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      const parameters: { temperature?: number; max_tokens?: number; top_p?: number } = {};

      if (temperature !== '') parameters.temperature = parseFloat(temperature);
      if (maxTokens !== '') parameters.max_tokens = parseInt(maxTokens);
      if (topP !== '') parameters.top_p = parseFloat(topP);

      await onSave(config.config_id, parameters);
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Edit Parameters</h2>
        <p className="text-gray-600 mb-6">{config.name}</p>

        <div className="space-y-4">
          {/* Temperature */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Temperature (0-2)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="2"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                errors.temperature ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="e.g., 0.7"
            />
            {errors.temperature && (
              <p className="text-red-500 text-sm mt-1">{errors.temperature}</p>
            )}
          </div>

          {/* Max Tokens */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Tokens
            </label>
            <input
              type="number"
              step="1"
              min="1"
              value={maxTokens}
              onChange={(e) => setMaxTokens(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                errors.max_tokens ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="e.g., 500"
            />
            {errors.max_tokens && (
              <p className="text-red-500 text-sm mt-1">{errors.max_tokens}</p>
            )}
          </div>

          {/* Top P */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Top P (0-1)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="1"
              value={topP}
              onChange={(e) => setTopP(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                errors.top_p ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="e.g., 1"
            />
            {errors.top_p && (
              <p className="text-red-500 text-sm mt-1">{errors.top_p}</p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ConfigsPage() {
  const [configs, setConfigs] = useState<ModelConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingConfig, setEditingConfig] = useState<ModelConfig | null>(null);

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      setLoading(true);
      const data = await api.getConfigs();
      setConfigs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load configs');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async (configId: string, parameters: { temperature?: number; max_tokens?: number; top_p?: number }) => {
    await api.updateConfigParameters(configId, parameters);
    await loadConfigs();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading configurations...</div>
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Model Configurations</h1>
        <p className="text-gray-500 mt-1">{configs.length} configurations available</p>
      </div>

      {/* Configs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {configs.map((config) => (
          <div key={config.config_id} className="bg-white shadow rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900">{config.name}</h2>
                <p className="text-gray-600 mt-1">{config.description}</p>
              </div>
              <span className="ml-4 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                {config.model_type}
              </span>
            </div>

            <dl className="mt-4 space-y-2">
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500">Config ID</dt>
                <dd className="text-sm text-gray-900">{config.config_id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500">Model Name</dt>
                <dd className="text-sm text-gray-900">{config.model_name}</dd>
              </div>
            </dl>

            {config.parameters && Object.keys(config.parameters).length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-gray-900">Parameters</h3>
                  <button
                    onClick={() => setEditingConfig(config)}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Edit
                  </button>
                </div>
                <dl className="space-y-1">
                  {Object.entries(config.parameters).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <dt className="text-gray-600">{key}</dt>
                      <dd className="text-gray-900 font-medium">{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingConfig && (
        <EditModal
          config={editingConfig}
          isOpen={true}
          onClose={() => setEditingConfig(null)}
          onSave={handleSaveConfig}
        />
      )}

      {configs.length === 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
          <p className="text-gray-500">No model configurations found</p>
        </div>
      )}
    </div>
  );
}
