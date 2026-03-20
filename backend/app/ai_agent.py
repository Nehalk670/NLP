class AIAgent:
    def __init__(self):
        self.hints = {
            "tokenization": "Tokenization is splitting text into individual words or tokens. Try separating words by spaces and punctuation.",
            "stopword_removal": "Stopwords are common words like 'the', 'is', 'a' that don't carry much meaning. Remove them from the text.",
            "pos_tagging": "POS tagging identifies parts of speech: nouns (NN), verbs (VB), adjectives (JJ), etc. Label each word accordingly.",
            "stemming": "Stemming reduces words to their root form by removing suffixes like -ing, -ed, -s. For example, 'running' becomes 'run'.",
            "lemmatization": "Lemmatization converts words to their base dictionary form. It's similar to stemming but more accurate, considering context."
        }

        self.explanations = {
            "tokenization": "Tokenization breaks down text into smaller units called tokens, which are usually words or punctuation marks.",
            "stopword_removal": "Stopword removal eliminates common words that appear frequently but don't add much meaning to the text.",
            "pos_tagging": "Part-of-speech tagging assigns grammatical categories to words, helping understand sentence structure.",
            "stemming": "Stemming reduces words to their stem or root form, which can help in text analysis and search.",
            "lemmatization": "Lemmatization reduces words to their base or dictionary form, considering the word's context."
        }

    def get_hint(self, task):
        return self.hints.get(task, "Think carefully about the NLP concept and try again!")

    def get_hint_with_answer(self, task, correct_answer):
        base_hint = self.hints.get(task, "Think carefully about the NLP concept and try again!")
        if task == "tokenization":
            return f"{base_hint}\n\nCorrect answer: {', '.join(correct_answer) if isinstance(correct_answer, list) else str(correct_answer)}"
        elif task == "stopword_removal":
            return f"{base_hint}\n\nCorrect answer: {correct_answer if isinstance(correct_answer, str) else ' '.join(correct_answer)}"
        elif task == "pos_tagging":
            formatted_answer = []
            if isinstance(correct_answer, list):
                for item in correct_answer:
                    if isinstance(item, list) and len(item) == 2:
                        formatted_answer.append(f"{item[0]}/{item[1]}")
                    else:
                        formatted_answer.append(str(item))
            return f"{base_hint}\n\nCorrect answer: {', '.join(formatted_answer)}"
        elif task in ["stemming", "lemmatization"]:
            return f"{base_hint}\n\nCorrect answer: {', '.join(correct_answer) if isinstance(correct_answer, list) else str(correct_answer)}"
        else:
            return base_hint

    def explain_concept(self, task):
        return self.explanations.get(task, "This is an important NLP concept. Keep learning!")

    def motivate(self, correct=False):
        if correct:
            return "Great job! You're mastering NLP concepts. Keep it up!"
        else:
            return "Don't worry, learning takes time. Try again or ask for a hint!"

    def answer_question(self, question):
        # Simple rule-based responses
        question = question.lower()
        if "what is" in question and "nlp" in question:
            return "NLP stands for Natural Language Processing, which is a field of AI that helps computers understand and process human language."
        elif "tokenization" in question:
            return self.explain_concept("tokenization")
        elif "stopword" in question:
            return self.explain_concept("stopword_removal")
        elif "pos" in question or "tagging" in question:
            return self.explain_concept("pos_tagging")
        elif "stemming" in question:
            return self.explain_concept("stemming")
        elif "lemmatization" in question:
            return self.explain_concept("lemmatization")
        else:
            return "I'm here to help with NLP concepts. Ask me about tokenization, POS tagging, stemming, or other NLP topics!"