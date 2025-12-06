'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Summary } from '@/types';
import Link from 'next/link';

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    try {
      setLoading(true);
      const data = await api.getSummary();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load summary');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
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

  if (!summary) return null;

  const metrics = [
    {
      name: 'Total Runs',
      value: summary.total_runs,
      color: 'bg-blue-500',
    },
    {
      name: 'Avg Accuracy',
      value: summary.avg_accuracy.toFixed(2),
      color: 'bg-green-500',
      max: 5,
    },
    {
      name: 'Avg Grounding',
      value: summary.avg_grounding.toFixed(2),
      color: 'bg-purple-500',
      max: 5,
    },
    {
      name: 'Hallucination Rate',
      value: `${summary.hallucination_rate.toFixed(1)}%`,
      color: 'bg-red-500',
    },
    {
      name: 'Context Relevance',
      value: summary.avg_context_relevance.toFixed(2),
      color: 'bg-yellow-500',
      max: 5,
    },
    {
      name: 'Business Value',
      value: summary.avg_business_value.toFixed(2),
      color: 'bg-indigo-500',
      max: 5,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of GenAI evaluation metrics</p>
        </div>
        <Link
          href="/runs"
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          View All Runs
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((metric) => (
          <div key={metric.name} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{metric.name}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{metric.value}</p>
                {metric.max && (
                  <p className="text-sm text-gray-500 mt-1">out of {metric.max}</p>
                )}
              </div>
              <div className={`w-12 h-12 rounded-full ${metric.color} opacity-20`}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/runs"
            className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition"
          >
            <h3 className="font-semibold text-gray-900">View Runs</h3>
            <p className="text-sm text-gray-600 mt-1">Browse all evaluation runs</p>
          </Link>
          <Link
            href="/scenarios"
            className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition"
          >
            <h3 className="font-semibold text-gray-900">Manage Scenarios</h3>
            <p className="text-sm text-gray-600 mt-1">View and create test scenarios</p>
          </Link>
          <Link
            href="/configs"
            className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition"
          >
            <h3 className="font-semibold text-gray-900">Model Configs</h3>
            <p className="text-sm text-gray-600 mt-1">Manage model configurations</p>
          </Link>
        </div>
      </div>

      {/* Info */}
      {summary.total_runs === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Get Started</h3>
          <p className="text-blue-800">
            No evaluation runs yet. Visit the{' '}
            <Link href="/scenarios" className="underline font-semibold">
              Scenarios
            </Link>{' '}
            page to start running evaluations.
          </p>
        </div>
      )}
    </div>
  );
}
