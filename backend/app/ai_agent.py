import re


class AIAgent:
    """Small deterministic NLP tutor based on topic and question intent."""

    def __init__(self):
        self.hints = {
            "tokenization": "Tokenization splits text into words and punctuation. Select every token, including punctuation.",
            "stopword_removal": "Stopwords are frequent function words such as 'the', 'is', and 'a'. Select the words to remove.",
            "pos_tagging": "POS tagging labels grammatical roles. Use the available tags and match each word to its role.",
            "stemming": "Stemming strips word endings to find a rough root. Enter one stem for each token, in order.",
            "lemmatization": "Lemmatization finds a dictionary form using context. Enter one lemma for each token, in order."
        }

        self.explanations = {
            "tokenization": "Tokenization breaks text into smaller units called tokens, including words, subwords, or punctuation.",
            "stopword_removal": "Stopword removal filters frequent words that often add little content, but the best list depends on the task.",
            "pos_tagging": "Part-of-speech tagging assigns grammatical categories such as noun, verb, adjective, and adverb to words.",
            "stemming": "Stemming reduces words to a rough root by trimming endings. It is fast, but the result may not be a real word.",
            "lemmatization": "Lemmatization finds a dictionary base form using context and is usually more precise than stemming."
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

    @staticmethod
    def _normalize(question):
        return re.sub(r"\s+", " ", question.casefold().strip())

    @staticmethod
    def _intent(question):
        if re.search(r"\b(difference|different|versus|vs\.?|compare|comparison)\b", question):
            return "comparison"
        if re.search(r"\b(example|examples|demonstrate|show me)\b", question):
            return "example"
        if re.search(r"\b(why|useful|purpose|benefit|benefits|used for|applications?)\b", question):
            return "purpose"
        if re.search(r"\b(how|work|works|process|steps?)\b", question):
            return "how"
        if re.search(r"\b(what|define|definition|meaning|mean|explain)\b", question):
            return "definition"
        return "general"

    @staticmethod
    def _topics(question):
        topics = []
        if re.search(r"\b(natural language processing|nlp)\b", question):
            topics.append("nlp")
        if re.search(r"\b(tokeniz(?:e|ation|ing)|tokens?)\b", question):
            topics.append("tokenization")
        if re.search(r"\b(stop ?words?|stopword removal)\b", question):
            topics.append("stopword_removal")
        if re.search(r"\b(pos|part[s ]of speech|tagging|nn|vb|jj|rb)\b", question):
            topics.append("pos_tagging")
        if re.search(r"\bstemming?\b|\bstem\b", question):
            topics.append("stemming")
        if re.search(r"\blemmatiz(?:e|ation|ing)|\blemma\b", question):
            topics.append("lemmatization")
        return topics

    def answer_question(self, question):
        normalized = self._normalize(question)
        intent = self._intent(normalized)
        topics = self._topics(normalized)

        if not topics:
            return ("I'm your NLP Tutor, so I can help with Natural Language Processing concepts "
                    "such as tokenization, stopwords, POS tagging, stemming, and lemmatization. "
                    "Try asking me about one of these topics.")

        if "stemming" in topics and "lemmatization" in topics:
            return ("Stemming trims word endings to make a rough root, such as 'studies' -> 'studi'. "
                    "Lemmatization uses vocabulary and context to find a base word, such as 'studies' -> 'study'. "
                    "Lemmatization is usually more accurate, while stemming is faster.")

        topic = topics[0]
        if topic == "nlp":
            if re.search(r"\b(applications?|use cases?|where .* used)\b", normalized):
                return "NLP applications include search ranking, spam filtering, machine translation, sentiment analysis, speech assistants, summarization, and extracting facts from documents."
            if intent == "purpose":
                return "NLP is useful because it turns human language into data that software can search, classify, translate, summarize, or respond to."
            if intent == "example":
                return "Examples of NLP include spam filters, search suggestions, translation, sentiment analysis, speech assistants, and document classification."
            if intent == "how":
                return "An NLP system commonly tokenizes text, represents language as features, applies a model or rules, and evaluates the result against the task."
            if intent == "definition":
                return "Natural Language Processing (NLP) is the field of computing that helps software understand, analyze, and generate human language."
            return "NLP connects language and computation. This learning path starts with tokenization, stopwords, POS tagging, stemming, and lemmatization."
        if topic == "tokenization":
            if intent == "purpose":
                return "Tokenization converts raw text into manageable units that NLP algorithms can process. 'I love NLP!' can become ['I', 'love', 'NLP', '!']."
            if intent == "example":
                return "For 'NLP is fun!', wordpunct tokenization produces ['NLP', 'is', 'fun', '!']."
            if intent == "how":
                return "A tokenizer scans text boundaries and separates words, punctuation, or subwords. The exact units depend on the tokenizer and task."
            return "Tokenization is the process of splitting text into smaller units called tokens, such as words, subwords, or punctuation."
        if topic == "stopword_removal":
            if intent == "purpose":
                return "Removing stopwords can reduce noise and the number of features in tasks like search or topic analysis, but they should be kept when grammar or meaning depends on them."
            if intent == "example":
                return "In 'The cat is on the mat', a stopword list might remove 'The', 'is', 'on', and 'the', leaving 'cat mat'. The exact result depends on the list."
            return "Stopwords are frequent words such as 'the', 'is', 'a', and 'of'. They may be removed when they add little content, but there is no universal stopword list."
        if topic == "pos_tagging":
            tag_meanings = {"nn": "singular noun", "vb": "base-form verb", "jj": "adjective", "rb": "adverb"}
            tag_match = re.search(r"\b(nn|vb|jj|rb)\b", normalized)
            if tag_match:
                return f"{tag_match.group(1).upper()} means {tag_meanings[tag_match.group(1)]}. POS tags tell an NLP system how a word functions in context."
            if intent == "purpose":
                return "POS tagging helps systems understand sentence structure, disambiguate word meanings, and support parsing, extraction, and lemmatization."
            if intent == "example":
                return "In 'Birds fly', a tagger might produce [('Birds', 'NNS'), ('fly', 'VBP')]. The tags describe each word's grammatical role."
            return "POS tagging assigns grammatical labels to words. Common tags include NN for noun, VB for verb, JJ for adjective, and RB for adverb."
        if topic == "stemming":
            if intent == "purpose":
                return "Stemming groups related word forms for fast search or feature matching, even though its rough roots are not always dictionary words."
            if intent == "example":
                return "A Porter stemmer may reduce 'connect', 'connected', and 'connecting' toward 'connect'. It can also produce rough forms such as 'studi' from 'studies'."
            return "Stemming reduces a word by trimming suffixes. It is quick and useful for matching, but it ignores much of the word's context and may create non-words."
        if topic == "lemmatization":
            if intent == "purpose":
                return "Lemmatization helps group word forms while preserving a meaningful dictionary base, which is useful when grammatical context matters."
            if intent == "example":
                return "With context, lemmatization can map 'was' to 'be', 'children' to 'child', and 'running' to 'run'."
            return "Lemmatization maps a word to its dictionary form using vocabulary and grammatical context. It is usually more precise than stemming, but can require more linguistic resources."

        return self.explain_concept(topic)