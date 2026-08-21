import nltk
from nltk.tokenize import wordpunct_tokenize, sent_tokenize
from nltk.corpus import stopwords, wordnet
from nltk.stem import PorterStemmer, WordNetLemmatizer
from nltk import pos_tag

REQUIRED_RESOURCES = {
    "punkt": ("tokenizers/punkt",),
    "stopwords": ("corpora/stopwords",),
    "wordnet": ("corpora/wordnet", "corpora/wordnet.zip"),
    "omw-1.4": ("corpora/omw-1.4", "corpora/omw-1.4.zip"),
    "averaged_perceptron_tagger": (
        "taggers/averaged_perceptron_tagger",
        "taggers/averaged_perceptron_tagger_eng",
    ),
}


def missing_resources():
    missing = []
    for name, locations in REQUIRED_RESOURCES.items():
        if not any(_resource_exists(location) for location in locations):
            missing.append(name)
    return missing


def _resource_exists(location):
    try:
        nltk.data.find(location)
        return True
    except (LookupError, OSError):
        return False


def ensure_resources():
    missing = missing_resources()
    if missing:
        resources = ", ".join(missing)
        raise RuntimeError(
            f"Missing NLTK resources: {resources}. "
            "Run 'python -m app.setup_nltk' from the backend directory."
        )


class NLPProcessor:

    def __init__(self):
        ensure_resources()
        self.stemmer = PorterStemmer()
        self.lemmatizer = WordNetLemmatizer()
        self.stop_words = set(stopwords.words('english'))

    # Map POS tag to WordNet format
    def _get_wordnet_pos(self, treebank_tag):
        if treebank_tag.startswith('J'):
            return wordnet.ADJ
        elif treebank_tag.startswith('V'):
            return wordnet.VERB
        elif treebank_tag.startswith('N'):
            return wordnet.NOUN
        elif treebank_tag.startswith('R'):
            return wordnet.ADV
        else:
            return wordnet.NOUN

    # TOKENIZATION
    def tokenize(self, text):
        return wordpunct_tokenize(text)

    # SENTENCE TOKENIZATION
    def sentence_tokenize(self, text):
        return sent_tokenize(text)

    # STOPWORD REMOVAL
    def remove_stopwords(self, tokens):
        return [word for word in tokens if word.lower() not in self.stop_words]

    # POS TAGGING
    def pos_tagging(self, tokens):
        return pos_tag(tokens)

    # STEMMING
    def stem(self, tokens):
        return [self.stemmer.stem(word) for word in tokens]

    # LEMMATIZATION
    def lemmatize(self, tokens):
        tagged_tokens = self.pos_tagging(tokens)
        return [
            self.lemmatizer.lemmatize(word, self._get_wordnet_pos(tag))
            for word, tag in tagged_tokens
        ]

    # MAIN NLP PROCESSOR
    def process_text(self, text, task):

        tokens = self.tokenize(text)

        if task == "tokenization":
            return tokens

        elif task == "stopword_removal":
            return self.remove_stopwords(tokens)

        elif task == "pos_tagging":
            return self.pos_tagging(tokens)

        elif task == "stemming":
            return self.stem(tokens)

        elif task == "lemmatization":
            return self.lemmatize(tokens)

        return tokens

    # VALIDATE USER ANSWER
    def validate_answer(self, user_answer, correct_answer, task):
        if task not in REQUIRED_RESOURCES and task not in {
            "tokenization", "stopword_removal", "pos_tagging", "stemming", "lemmatization"
        }:
            return False

        if task == "pos_tagging":
            return self._normalize_pos_answer(user_answer) == self._normalize_pos_answer(correct_answer)

        expected = list(correct_answer)
        actual = self._parse_list_answer(user_answer)

        if task == "tokenization":
            return sorted(actual, key=str.casefold) == sorted(expected, key=str.casefold)

        if len(actual) != len(expected):
            return False
        return all(str(left).strip().casefold() == str(right).strip().casefold()
                   for left, right in zip(actual, expected))

    @staticmethod
    def _parse_list_answer(answer):
        if isinstance(answer, list):
            return answer
        if isinstance(answer, str):
            return answer.split()
        return []

    @staticmethod
    def _normalize_pos_answer(answer):
        if isinstance(answer, str):
            answer = answer.split()
        if not isinstance(answer, list):
            return []

        normalized = []
        for item in answer:
            if isinstance(item, dict):
                word, tag = item.get("word"), item.get("tag")
            elif isinstance(item, (list, tuple)) and len(item) == 2:
                word, tag = item
            elif isinstance(item, str) and "/" in item:
                word, tag = item.rsplit("/", 1)
            else:
                return []
            normalized.append((str(word).strip().casefold(), str(tag).strip().upper()))
        return normalized
