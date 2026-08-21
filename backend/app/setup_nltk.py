"""Download the NLTK resources required by the application."""

import nltk

RESOURCES = (
    "punkt",
    "punkt_tab",
    "stopwords",
    "wordnet",
    "omw-1.4",
    "averaged_perceptron_tagger",
    "averaged_perceptron_tagger_eng",
)


def main():
    for resource in RESOURCES:
        print(f"Downloading NLTK resource: {resource}")
        nltk.download(resource)


if __name__ == "__main__":
    main()