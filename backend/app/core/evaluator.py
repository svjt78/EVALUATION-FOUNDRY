from typing import Dict, Any, List
from datetime import datetime

from app.core.llm_client import llm_client
from app.core.file_storage import storage
from app.core.metrics.accuracy import evaluate_accuracy
from app.core.metrics.grounding import evaluate_grounding
from app.core.metrics.hallucination import evaluate_hallucination
from app.core.metrics.context_relevance import evaluate_context_relevance
from app.core.metrics.business_value import evaluate_business_value


class Evaluator:
    """Main evaluator orchestrating all metric evaluations."""

    def __init__(self):
        self.storage = storage
        self.llm_client = llm_client

    def execute_run(
        self,
        scenario_id: str,
        test_case_id: str,
        model_config_id: str,
    ) -> Dict[str, Any]:
        """
        Execute a full evaluation run:
        1. Get test case
        2. Generate answer using LLM
        3. Evaluate all metrics
        4. Save run and metrics
        """

        # Get scenario and test case
        scenario = self.storage.get_scenario(scenario_id)
        if not scenario:
            raise ValueError(f"Scenario {scenario_id} not found")

        test_case = None
        for tc in scenario.get("test_cases", []):
            if tc.get("test_case_id") == test_case_id:
                test_case = tc
                break

        if not test_case:
            raise ValueError(f"Test case {test_case_id} not found in scenario {scenario_id}")

        # Get model config
        model_config = self.storage.get_model_config(model_config_id)
        if not model_config:
            raise ValueError(f"Model config {model_config_id} not found")

        # Prepare input
        question = test_case.get("question")
        expected_answer = test_case.get("expected_answer")
        context = test_case.get("context", [])

        # Generate answer
        output = self.llm_client.generate_answer(
            question=question,
            context=context if context else None,
            temperature=model_config.get("parameters", {}).get("temperature", 0.7),
            max_tokens=model_config.get("parameters", {}).get("max_tokens", 500),
        )

        # Create run record
        run_id = datetime.utcnow().strftime("%Y-%m-%dT%H-%M-%S")
        run_data = {
            "run_id": run_id,
            "scenario_id": scenario_id,
            "test_case_id": test_case_id,
            "model_config_id": model_config_id,
            "input": {
                "question": question,
                "context": context if context else None,
                "expected_answer": expected_answer,
            },
            "output": output,
            "intermediate_steps": {
                "retrieved_docs": output.get("retrieved_docs", [])
            },
            "timestamp": datetime.utcnow().isoformat() + "Z",
        }

        # Save run
        self.storage.save_run(run_id, run_data)

        # Evaluate metrics
        metrics = self.evaluate_metrics(
            model_answer=output["answer"],
            expected_answer=expected_answer,
            question=question,
            context=context if context else None,
        )

        # Save metrics
        metrics_data = {
            "run_id": run_id,
            "metrics": metrics,
        }
        self.storage.save_metrics(run_id, metrics_data)

        return run_data

    def evaluate_metrics(
        self,
        model_answer: str,
        expected_answer: str,
        question: str,
        context: List[str] = None,
    ) -> List[Dict[str, Any]]:
        """Evaluate all metrics for a run."""

        metrics = []

        # 1. Accuracy
        accuracy_result = evaluate_accuracy(
            model_answer=model_answer,
            expected_answer=expected_answer,
            question=question,
        )
        metrics.append(accuracy_result)

        # 2. Grounding (if context available)
        if context:
            grounding_result = evaluate_grounding(
                model_answer=model_answer,
                context=context,
                question=question,
            )
            metrics.append(grounding_result)

            # 3. Hallucination
            hallucination_result = evaluate_hallucination(
                model_answer=model_answer,
                context=context,
                question=question,
            )
            metrics.append(hallucination_result)

            # 4. Context Relevance
            context_relevance_result = evaluate_context_relevance(
                context=context,
                question=question,
            )
            metrics.append(context_relevance_result)

        # 5. Business Value
        business_value_result = evaluate_business_value(
            model_answer=model_answer,
            question=question,
            expected_answer=expected_answer,
        )
        metrics.append(business_value_result)

        return metrics


# Global instance
evaluator = Evaluator()
