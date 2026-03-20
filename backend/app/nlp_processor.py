import nltk
from nltk.tokenize import wordpunct_tokenize, sent_tokenize
from nltk.corpus import stopwords, wordnet
from nltk.stem import PorterStemmer, WordNetLemmatizer
from nltk import pos_tag

# Download required NLTK datasets (quiet=True prevents console spam)
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('wordnet', quiet=True)
nltk.download('omw-1.4', quiet=True)
nltk.download('averaged_perceptron_tagger', quiet=True)


class NLPProcessor:

    def __init__(self):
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

        # Convert string answers from frontend into lists
        if isinstance(user_answer, str):
            user_answer = user_answer.split()

        # Tokenization: order doesn't matter
        if task == "tokenization":
            return sorted(user_answer) == sorted(correct_answer)

        # Other tasks: exact match
        return user_answer == correct_answer
