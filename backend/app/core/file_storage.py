import json
import os
from datetime import datetime
from typing import List, Dict, Any, Optional
from pathlib import Path


class FileStorage:
    """Flat-file storage layer for scenarios, runs, and metrics."""

    def __init__(self, data_dir: str = "data"):
        self.data_dir = Path(data_dir)
        self.scenarios_file = self.data_dir / "scenarios.json"
        self.model_configs_file = self.data_dir / "model_configs.json"
        self.runs_dir = self.data_dir / "runs"
        self.metrics_dir = self.data_dir / "metrics"
        self.exports_dir = self.data_dir / "exports"

        # Ensure directories exist
        self._ensure_directories()

    def _ensure_directories(self):
        """Create necessary directories if they don't exist."""
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.runs_dir.mkdir(parents=True, exist_ok=True)
        self.metrics_dir.mkdir(parents=True, exist_ok=True)
        self.exports_dir.mkdir(parents=True, exist_ok=True)

    def _read_json(self, file_path: Path) -> Any:
        """Read JSON file."""
        if not file_path.exists():
            return None
        with open(file_path, "r") as f:
            return json.load(f)

    def _write_json(self, file_path: Path, data: Any):
        """Write JSON file."""
        file_path.parent.mkdir(parents=True, exist_ok=True)
        with open(file_path, "w") as f:
            json.dump(data, f, indent=2)

    # Scenarios
    def get_scenarios(self) -> List[Dict[str, Any]]:
        """Get all scenarios."""
        data = self._read_json(self.scenarios_file)
        return data if data else []

    def get_scenario(self, scenario_id: str) -> Optional[Dict[str, Any]]:
        """Get a specific scenario."""
        scenarios = self.get_scenarios()
        for scenario in scenarios:
            if scenario.get("scenario_id") == scenario_id:
                return scenario
        return None

    def save_scenarios(self, scenarios: List[Dict[str, Any]]):
        """Save scenarios to file."""
        self._write_json(self.scenarios_file, scenarios)

    def add_scenario(self, scenario: Dict[str, Any]):
        """Add a new scenario."""
        scenarios = self.get_scenarios()
        scenarios.append(scenario)
        self.save_scenarios(scenarios)

    def update_scenario(self, scenario_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Update a scenario's metadata (not test cases)."""
        scenarios = self.get_scenarios()
        updated_scenario = None

        for scenario in scenarios:
            if scenario.get("scenario_id") == scenario_id:
                # Update only the provided fields
                for key, value in updates.items():
                    if key != "test_cases":  # Don't update test_cases through this method
                        scenario[key] = value
                updated_scenario = scenario
                break

        if updated_scenario:
            self.save_scenarios(scenarios)
            return updated_scenario
        return None

    def delete_scenario(self, scenario_id: str) -> bool:
        """Delete a scenario."""
        scenarios = self.get_scenarios()
        original_length = len(scenarios)
        scenarios = [s for s in scenarios if s.get("scenario_id") != scenario_id]

        if len(scenarios) < original_length:
            self.save_scenarios(scenarios)
            return True
        return False

    def add_test_case(self, scenario_id: str, test_case: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Add a test case to a scenario."""
        scenarios = self.get_scenarios()
        updated_scenario = None

        for scenario in scenarios:
            if scenario.get("scenario_id") == scenario_id:
                if "test_cases" not in scenario:
                    scenario["test_cases"] = []
                scenario["test_cases"].append(test_case)
                updated_scenario = scenario
                break

        if updated_scenario:
            self.save_scenarios(scenarios)
            return updated_scenario
        return None

    def update_test_case(self, scenario_id: str, test_case_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Update a test case within a scenario."""
        scenarios = self.get_scenarios()
        updated_test_case = None

        for scenario in scenarios:
            if scenario.get("scenario_id") == scenario_id:
                for test_case in scenario.get("test_cases", []):
                    if test_case.get("test_case_id") == test_case_id:
                        # Update only the provided fields
                        for key, value in updates.items():
                            test_case[key] = value
                        updated_test_case = test_case
                        break
                break

        if updated_test_case:
            self.save_scenarios(scenarios)
            return updated_test_case
        return None

    def delete_test_case(self, scenario_id: str, test_case_id: str) -> bool:
        """Delete a test case from a scenario."""
        scenarios = self.get_scenarios()

        for scenario in scenarios:
            if scenario.get("scenario_id") == scenario_id:
                original_length = len(scenario.get("test_cases", []))
                scenario["test_cases"] = [
                    tc for tc in scenario.get("test_cases", [])
                    if tc.get("test_case_id") != test_case_id
                ]

                if len(scenario["test_cases"]) < original_length:
                    self.save_scenarios(scenarios)
                    return True
                return False
        return False

    # Model Configs
    def get_model_configs(self) -> List[Dict[str, Any]]:
        """Get all model configurations."""
        data = self._read_json(self.model_configs_file)
        return data if data else []

    def get_model_config(self, config_id: str) -> Optional[Dict[str, Any]]:
        """Get a specific model config."""
        configs = self.get_model_configs()
        for config in configs:
            if config.get("config_id") == config_id:
                return config
        return None

    def save_model_configs(self, configs: List[Dict[str, Any]]):
        """Save model configs to file."""
        self._write_json(self.model_configs_file, configs)

    def update_model_config_parameters(self, config_id: str, parameters: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Update parameters of a specific model config."""
        configs = self.get_model_configs()
        updated_config = None

        for config in configs:
            if config.get("config_id") == config_id:
                # Merge new parameters with existing ones
                if config.get("parameters"):
                    config["parameters"].update(parameters)
                else:
                    config["parameters"] = parameters
                updated_config = config
                break

        if updated_config:
            self.save_model_configs(configs)
            return updated_config
        return None

    # Runs
    def save_run(self, run_id: str, run_data: Dict[str, Any]):
        """Save a run to file."""
        run_file = self.runs_dir / f"{run_id}.json"
        self._write_json(run_file, run_data)

    def get_run(self, run_id: str) -> Optional[Dict[str, Any]]:
        """Get a specific run."""
        run_file = self.runs_dir / f"{run_id}.json"
        return self._read_json(run_file)

    def get_all_runs(self) -> List[Dict[str, Any]]:
        """Get all runs."""
        runs = []
        if not self.runs_dir.exists():
            return runs

        for run_file in sorted(self.runs_dir.glob("*.json"), reverse=True):
            run_data = self._read_json(run_file)
            if run_data:
                runs.append(run_data)
        return runs

    # Metrics
    def save_metrics(self, run_id: str, metrics_data: Dict[str, Any]):
        """Save metrics for a run."""
        metrics_file = self.metrics_dir / f"{run_id}_metrics.json"
        self._write_json(metrics_file, metrics_data)

    def get_metrics(self, run_id: str) -> Optional[Dict[str, Any]]:
        """Get metrics for a specific run."""
        metrics_file = self.metrics_dir / f"{run_id}_metrics.json"
        return self._read_json(metrics_file)

    def get_all_metrics(self) -> List[Dict[str, Any]]:
        """Get all metrics."""
        all_metrics = []
        if not self.metrics_dir.exists():
            return all_metrics

        for metrics_file in sorted(self.metrics_dir.glob("*_metrics.json"), reverse=True):
            metrics_data = self._read_json(metrics_file)
            if metrics_data:
                all_metrics.append(metrics_data)
        return all_metrics

    # Summary & Export
    def get_summary(self) -> Dict[str, Any]:
        """Generate summary statistics across all runs."""
        all_metrics = self.get_all_metrics()

        if not all_metrics:
            return {
                "total_runs": 0,
                "avg_accuracy": 0,
                "avg_grounding": 0,
                "hallucination_rate": 0,
                "avg_context_relevance": 0,
                "avg_business_value": 0,
            }

        # Aggregate metrics
        accuracy_scores = []
        grounding_scores = []
        hallucination_count = 0
        context_scores = []
        business_scores = []

        for metrics_record in all_metrics:
            for metric in metrics_record.get("metrics", []):
                metric_name = metric.get("metric_name")

                if metric_name == "accuracy_score" and metric.get("value_numeric") is not None:
                    accuracy_scores.append(metric["value_numeric"])
                elif metric_name == "grounding_score" and metric.get("value_numeric") is not None:
                    grounding_scores.append(metric["value_numeric"])
                elif metric_name == "hallucination_flag":
                    if metric.get("value_text", "").lower() == "yes":
                        hallucination_count += 1
                elif metric_name == "context_relevance" and metric.get("value_numeric") is not None:
                    context_scores.append(metric["value_numeric"])
                elif metric_name == "business_value" and metric.get("value_numeric") is not None:
                    business_scores.append(metric["value_numeric"])

        total = len(all_metrics)

        return {
            "total_runs": total,
            "avg_accuracy": sum(accuracy_scores) / len(accuracy_scores) if accuracy_scores else 0,
            "avg_grounding": sum(grounding_scores) / len(grounding_scores) if grounding_scores else 0,
            "hallucination_rate": (hallucination_count / total * 100) if total > 0 else 0,
            "avg_context_relevance": sum(context_scores) / len(context_scores) if context_scores else 0,
            "avg_business_value": sum(business_scores) / len(business_scores) if business_scores else 0,
        }


# Global instance
storage = FileStorage()
