import json
from typing import List, Dict, Any, Optional
from openai import OpenAI
from app.config import settings


class LLMClient:
    """Client for interacting with OpenAI LLM."""

    def __init__(self):
        self.client = OpenAI(api_key=settings.openai_api_key)
        self.model = settings.openai_model

    def generate_answer(
        self,
        question: str,
        context: Optional[List[str]] = None,
        temperature: float = 0.7,
        max_tokens: int = 500,
    ) -> Dict[str, Any]:
        """Generate an answer to a question, optionally using context (RAG)."""

        # Build prompt
        if context:
            context_text = "\n\n".join([f"Document {i+1}: {doc}" for i, doc in enumerate(context)])
            prompt = f"""Based on the following context, answer the question.

Context:
{context_text}

Question: {question}

Answer:"""
        else:
            prompt = f"Question: {question}\n\nAnswer:"

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a helpful assistant that provides accurate and concise answers."},
                    {"role": "user", "content": prompt}
                ],
                temperature=temperature,
                max_tokens=max_tokens,
            )

            answer = response.choices[0].message.content.strip()

            return {
                "answer": answer,
                "retrieved_docs": context if context else [],
                "confidence": None,  # Could be enhanced with confidence scoring
            }

        except Exception as e:
            return {
                "answer": f"Error generating answer: {str(e)}",
                "retrieved_docs": [],
                "confidence": 0.0,
            }

    def judge_metric(
        self,
        prompt: str,
        temperature: float = 0.3,
    ) -> str:
        """Use LLM as a judge to evaluate a metric."""

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are an expert evaluator. Provide structured JSON responses."},
                    {"role": "user", "content": prompt}
                ],
                temperature=temperature,
                response_format={"type": "json_object"},
            )

            result = response.choices[0].message.content.strip()
            return result

        except Exception as e:
            return json.dumps({
                "error": str(e),
                "score": 0,
                "explanation": f"Error during evaluation: {str(e)}"
            })


# Global instance
llm_client = LLMClient()
