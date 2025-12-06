'use client';

export default function MetricsGuidePage() {
  const metrics = [
    {
      name: 'Accuracy Score',
      icon: '🎯',
      scale: '0-5',
      alwaysApplied: true,
      description: 'Measures how correct the model\'s answer is compared to the expected answer.',
      purpose: 'Core correctness measure using both exact matching and semantic similarity.',
      interpretation: [
        { score: '5', meaning: 'Perfectly correct' },
        { score: '4', meaning: 'Correct with slight imprecision' },
        { score: '3', meaning: 'Mostly correct with minor errors' },
        { score: '2', meaning: 'Partially correct' },
        { score: '1', meaning: 'Mostly incorrect with minor correct elements' },
        { score: '0', meaning: 'Completely incorrect' },
      ],
      methodology: 'First checks for exact string match. If not found, uses LLM to evaluate semantic similarity between model answer and expected answer.',
    },
    {
      name: 'Grounding Score',
      icon: '📚',
      scale: '0-5',
      alwaysApplied: false,
      appliedWhen: 'Only with RAG (when context documents are provided)',
      description: 'Evaluates how well the answer is supported by the provided context documents.',
      purpose: 'Ensures the model bases its answer on provided sources rather than external knowledge.',
      interpretation: [
        { score: '5', meaning: 'Fully grounded - all claims supported by context' },
        { score: '4', meaning: 'Well grounded with very minor gaps' },
        { score: '3', meaning: 'Moderately grounded with minor unsupported elements' },
        { score: '2', meaning: 'Some support but significant unsupported claims' },
        { score: '1', meaning: 'Minimal support, mostly unsupported claims' },
        { score: '0', meaning: 'No support from context, completely unsupported' },
      ],
      methodology: 'LLM analyzes each statement in the answer and identifies which are supported by context, which are unsupported, and any contradictions.',
    },
    {
      name: 'Hallucination Flag',
      icon: '⚠️',
      scale: 'Yes/No',
      alwaysApplied: false,
      appliedWhen: 'Only with RAG (when context documents are provided)',
      description: 'Detects whether the answer contains fabricated or unsupported information.',
      purpose: 'Identifies when the model makes up facts not present in the provided context.',
      interpretation: [
        { score: 'No', meaning: 'Answer does not contain hallucinations' },
        { score: 'Yes', meaning: 'Answer contains fabricated facts or unsupported claims' },
        { score: 'Unknown', meaning: 'Cannot determine (no context or evaluation error)' },
      ],
      methodology: 'LLM examines each factual claim and verifies it against the context. Identifies specific fabricated statements.',
      note: 'Different from Grounding Score: low grounding might mean vague answers, while hallucination specifically means false fabricated claims.',
    },
    {
      name: 'Context Relevance',
      icon: '🔍',
      scale: '0-5',
      alwaysApplied: false,
      appliedWhen: 'Only with RAG (when context documents are provided)',
      description: 'Evaluates the quality of retrieved documents for answering the question.',
      purpose: 'Assesses the retrieval system - whether the right documents were found.',
      interpretation: [
        { score: '5', meaning: 'Perfectly relevant - covers all required facts without noise' },
        { score: '4', meaning: 'Highly relevant - covers most facts with minimal noise' },
        { score: '3', meaning: 'Moderately relevant - covers some key facts' },
        { score: '2', meaning: 'Somewhat relevant with significant noise' },
        { score: '1', meaning: 'Mostly irrelevant with minimal useful content' },
        { score: '0', meaning: 'Completely irrelevant, no useful information' },
      ],
      methodology: 'LLM evaluates whether documents contain the facts needed to answer the question, and identifies irrelevant or noisy content.',
      note: 'Useful for diagnosing RAG issues - a low score indicates the retrieval system needs improvement.',
    },
    {
      name: 'Business Value',
      icon: '💼',
      scale: '0-5',
      alwaysApplied: true,
      description: 'Evaluates the practical business value and usefulness of the answer.',
      purpose: 'Measures real-world applicability across completeness, actionability, compliance, and safety.',
      interpretation: [
        { score: '5', meaning: 'Excellent - fully actionable, complete, compliant, and safe' },
        { score: '4', meaning: 'High value - actionable and complete' },
        { score: '3', meaning: 'Moderate value - usable but could be improved' },
        { score: '2', meaning: 'Limited value - missing key elements' },
        { score: '1', meaning: 'Minimal value - highly incomplete or unsafe' },
        { score: '0', meaning: 'No business value, unusable' },
      ],
      methodology: 'LLM evaluates four dimensions: Completeness (fully addresses question), Actionability (enables user action), Compliance (appropriate and compliant), Safety (responsible and risk-aware).',
    },
    {
      name: 'Consistency Score',
      icon: '🔄',
      scale: '0-1',
      alwaysApplied: false,
      appliedWhen: 'When multiple answers to the same question are available',
      description: 'Measures how consistent answers are when the same question is asked multiple times.',
      purpose: 'Evaluates model stability and reliability across repeated runs.',
      interpretation: [
        { score: '1.0', meaning: 'Perfectly consistent' },
        { score: '0.75', meaning: 'Mostly consistent with minor variations' },
        { score: '0.5', meaning: 'Moderately consistent' },
        { score: '0.25', meaning: 'Mostly inconsistent' },
        { score: '0.0', meaning: 'Completely inconsistent, contradictory answers' },
      ],
      methodology: 'LLM evaluates semantic similarity, factual consistency, and format consistency across multiple answers.',
      note: 'Currently not used in the evaluation pipeline but available for future use cases like temperature testing or model comparison.',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Metrics Guide</h1>
        <p className="text-gray-600 mt-2">
          Understanding the evaluation metrics used to assess model responses
        </p>
      </div>

      {/* Overview */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-blue-900 mb-3">Evaluation Philosophy</h2>
        <div className="space-y-2 text-blue-800">
          <p>
            <strong>Multi-dimensional:</strong> No single metric captures all aspects of quality. We evaluate across multiple dimensions to get a complete picture.
          </p>
          <p>
            <strong>LLM-powered:</strong> Uses GPT-3.5-turbo as an AI judge to understand semantic meaning and nuanced quality beyond simple text matching.
          </p>
          <p>
            <strong>Context-aware:</strong> Some metrics only apply to RAG scenarios where context documents are provided.
          </p>
          <p>
            <strong>Explainable:</strong> Every score comes with detailed reasoning explaining the evaluation.
          </p>
        </div>
      </div>

      {/* Metrics Summary Table */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Metrics at a Glance</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Metric
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Scale
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  When Applied
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {metrics.map((metric, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">{metric.icon}</span>
                      <span className="text-sm font-medium text-gray-900">{metric.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="text-sm text-gray-700 font-mono bg-gray-100 px-2 py-1 rounded">
                      {metric.scale}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm ${metric.alwaysApplied ? 'text-green-700 font-medium' : 'text-gray-600'}`}>
                      {metric.alwaysApplied ? 'Always' : metric.appliedWhen}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Metrics */}
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Detailed Metric Descriptions</h2>

        {metrics.map((metric, idx) => (
          <div key={idx} className="bg-white shadow rounded-lg p-6 border-l-4 border-primary-500">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center">
                <span className="text-4xl mr-3">{metric.icon}</span>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{metric.name}</h3>
                  <div className="flex items-center space-x-3 mt-1">
                    <span className="text-sm text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded">
                      Scale: {metric.scale}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      metric.alwaysApplied
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {metric.alwaysApplied ? 'Always Applied' : 'Conditional'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-1">Description</h4>
                <p className="text-gray-600">{metric.description}</p>
              </div>

              {metric.appliedWhen && !metric.alwaysApplied && (
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                  <p className="text-sm text-yellow-800">
                    <strong>When Applied:</strong> {metric.appliedWhen}
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-1">Purpose</h4>
                <p className="text-gray-600">{metric.purpose}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Scoring Scale</h4>
                <div className="space-y-2">
                  {metric.interpretation.map((interp, interpIdx) => (
                    <div key={interpIdx} className="flex items-start space-x-3">
                      <span className="text-sm font-mono bg-primary-100 text-primary-800 px-2 py-1 rounded min-w-[3rem] text-center">
                        {interp.score}
                      </span>
                      <span className="text-sm text-gray-700">{interp.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-1">Methodology</h4>
                <p className="text-gray-600 text-sm">{metric.methodology}</p>
              </div>

              {metric.note && (
                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> {metric.note}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Tips for Improvement */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Tips for Improving Scores</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Low Accuracy?</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Improve your prompts to be more specific</li>
              <li>• Use a more capable model (e.g., GPT-4)</li>
              <li>• Ensure expected answers are clear</li>
            </ul>
          </div>
          <div className="border border-gray-200 rounded p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Low Grounding?</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Constrain model to only use provided context</li>
              <li>• Lower temperature for more focused answers</li>
              <li>• Improve prompt to emphasize context usage</li>
            </ul>
          </div>
          <div className="border border-gray-200 rounded p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Hallucinations Detected?</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Use stricter prompting (e.g., "Only use provided context")</li>
              <li>• Lower temperature to reduce creativity</li>
              <li>• Add explicit warnings against fabrication</li>
            </ul>
          </div>
          <div className="border border-gray-200 rounded p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Low Context Relevance?</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Improve your embedding model</li>
              <li>• Tune retrieval parameters (top-k, threshold)</li>
              <li>• Enhance your knowledge base content</li>
            </ul>
          </div>
          <div className="border border-gray-200 rounded p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Low Business Value?</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Increase max_tokens for more complete answers</li>
              <li>• Improve prompts to request actionable details</li>
              <li>• Add examples of high-quality answers</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Additional Resources */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-3">Additional Resources</h2>
        <div className="space-y-2 text-gray-700">
          <p>
            For technical implementation details, see{' '}
            <code className="bg-gray-200 px-2 py-1 rounded text-sm">METRICS.md</code> in the project root directory.
          </p>
          <p>
            All metrics use the <strong>LLM-as-Judge</strong> approach with GPT-3.5-turbo for semantic understanding beyond simple text matching.
          </p>
          <p className="text-sm text-gray-600 mt-4">
            Evaluation typically takes 10-15 seconds per test case, running all applicable metrics sequentially.
          </p>
        </div>
      </div>
    </div>
  );
}
