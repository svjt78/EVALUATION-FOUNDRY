'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Run, Metrics } from '@/types';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function RunDetailPage() {
  const params = useParams();
  const runId = params.run_id as string;

  const [run, setRun] = useState<Run | null>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (runId) {
      loadRunDetails();
    }
  }, [runId]);

  const loadRunDetails = async () => {
    try {
      setLoading(true);
      const [runData, metricsData] = await Promise.all([
        api.getRun(runId),
        api.getMetrics(runId),
      ]);
      setRun(runData);
      setMetrics(metricsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load run details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading run details...</div>
      </div>
    );
  }

  if (error || !run) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error: {error || 'Run not found'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/runs" className="text-primary-600 hover:text-primary-700">
          ← Back to Runs
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">Run Details</h1>
        <p className="text-gray-500 mt-1">Run ID: {run.run_id}</p>
      </div>

      {/* Run Information */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Run Information</h2>
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <dt className="text-sm font-medium text-gray-500">Scenario ID</dt>
            <dd className="mt-1 text-sm text-gray-900">{run.scenario_id}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Test Case ID</dt>
            <dd className="mt-1 text-sm text-gray-900">{run.test_case_id}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Model Config ID</dt>
            <dd className="mt-1 text-sm text-gray-900">{run.model_config_id}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Timestamp</dt>
            <dd className="mt-1 text-sm text-gray-900">{new Date(run.timestamp).toLocaleString()}</dd>
          </div>
        </dl>
      </div>

      {/* Input/Output */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Input</h2>
          <div className="space-y-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Question</dt>
              <dd className="mt-1 text-sm text-gray-900">{run.input.question}</dd>
            </div>
            {run.input.expected_answer && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Expected Answer</dt>
                <dd className="mt-1 text-sm text-gray-900">{run.input.expected_answer}</dd>
              </div>
            )}
            {run.input.context && run.input.context.length > 0 && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Context</dt>
                <dd className="mt-2 space-y-2">
                  {run.input.context.map((ctx, idx) => (
                    <div key={idx} className="text-sm text-gray-900 bg-gray-50 p-3 rounded">
                      <span className="font-medium">Doc {idx + 1}:</span> {ctx}
                    </div>
                  ))}
                </dd>
              </div>
            )}
          </div>
        </div>

        {/* Output */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Output</h2>
          <div className="space-y-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Answer</dt>
              <dd className="mt-1 text-sm text-gray-900">{run.output.answer}</dd>
            </div>
            {run.output.retrieved_docs && run.output.retrieved_docs.length > 0 && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Retrieved Documents</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {run.output.retrieved_docs.join(', ')}
                </dd>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Metrics */}
      {metrics && (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Evaluation Metrics</h2>
          <div className="space-y-4">
            {metrics.metrics.map((metric, idx) => (
              <div key={idx} className="border-b border-gray-200 pb-4 last:border-0">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900 capitalize">
                      {metric.metric_name.replace(/_/g, ' ')}
                    </h3>
                    {metric.explanation && (
                      <p className="mt-1 text-sm text-gray-600">{metric.explanation}</p>
                    )}
                  </div>
                  <div className="ml-4 text-right">
                    {metric.value_numeric != null && (
                      <span className="text-2xl font-bold text-primary-600">
                        {metric.value_numeric.toFixed(2)}
                      </span>
                    )}
                    {metric.value_text && (
                      <span className="text-sm font-medium text-gray-700 capitalize">
                        {metric.value_text}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
