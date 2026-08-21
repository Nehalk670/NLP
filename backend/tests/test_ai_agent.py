import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.ai_agent import AIAgent


class TutorTests(unittest.TestCase):
    def setUp(self):
        self.tutor = AIAgent()

    def test_requested_questions_have_distinct_relevant_responses(self):
        questions = [
            "What is NLP?",
            "What is tokenization?",
            "Why do we tokenize text?",
            "Give me an example of tokenization.",
            "What are stopwords?",
            "Why remove stopwords?",
            "What is POS tagging?",
            "What does NN mean in POS tagging?",
            "What is stemming?",
            "Give me a stemming example.",
            "What is lemmatization?",
            "Give me a lemmatization example.",
            "What is the difference between stemming and lemmatization?",
            "Why is NLP useful?",
            "What are applications of NLP?",
        ]
        responses = [self.tutor.answer_question(question) for question in questions]
        self.assertGreaterEqual(len(set(responses)), 13)
        for response in responses:
            self.assertTrue(response)

    def test_tokenization_intents_are_different(self):
        definition = self.tutor.answer_question("What is tokenization?")
        purpose = self.tutor.answer_question("Why is tokenization useful?")
        example = self.tutor.answer_question("Give me an example of tokenization?")
        self.assertEqual(len({definition, purpose, example}), 3)
        self.assertIn("splitting", definition.lower())
        self.assertIn("algorithms", purpose.lower())
        self.assertIn("['nlp'", example.lower())

    def test_specific_pos_tag_and_comparison(self):
        self.assertIn("singular noun", self.tutor.answer_question("What does NN mean in POS tagging?"))
        comparison = self.tutor.answer_question("How is stemming different from lemmatization?")
        self.assertIn("Stemming", comparison)
        self.assertIn("Lemmatization", comparison)

    def test_out_of_scope_question_is_not_given_an_nlp_definition(self):
        response = self.tutor.answer_question("What is the capital of France?")
        self.assertIn("NLP Tutor", response)
        self.assertNotIn("Natural Language Processing (NLP) is the field", response)


if __name__ == "__main__":
    unittest.main()
