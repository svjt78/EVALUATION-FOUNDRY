export interface TestCase {
  test_case_id: string;
  question: string;
  expected_answer: string;
  context?: string[];
  metadata?: Record<string, any>;
}

export interface Scenario {
  scenario_id: string;
  name: string;
  description: string;
  test_cases: TestCase[];
}

export interface ModelConfig {
  config_id: string;
  name: string;
  description: string;
  model_type: string;
  model_name: string;
  parameters?: Record<string, any>;
}

export interface RunInput {
  question: string;
  context?: string[];
  expected_answer?: string;
}

export interface RunOutput {
  answer: string;
  retrieved_docs?: string[];
  confidence?: number;
}

export interface IntermediateSteps {
  retrieved_docs?: string[];
  agent_trace?: any[];
}

export interface Run {
  run_id: string;
  scenario_id: string;
  test_case_id: string;
  model_config_id: string;
  input: RunInput;
  output: RunOutput;
  intermediate_steps?: IntermediateSteps;
  timestamp: string;
}

export interface MetricResult {
  metric_name: string;
  value_numeric?: number;
  value_text?: string;
  judge_type?: string;
  explanation?: string;
}

export interface Metrics {
  run_id: string;
  metrics: MetricResult[];
}

export interface Summary {
  total_runs: number;
  avg_accuracy: number;
  avg_grounding: number;
  hallucination_rate: number;
  avg_context_relevance: number;
  avg_business_value: number;
}
