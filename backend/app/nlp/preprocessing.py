import re
import spacy

nlp = spacy.load("ru_core_news_sm")


def clean_text(text: str) -> str:
    if not text:
        return ""

    text = text.replace("\xa0", " ")
    text = re.sub(r"\s+", " ", text)
    text = text.strip()

    return text


def split_into_sentences(text: str) -> list[str]:
    cleaned_text = clean_text(text)

    if not cleaned_text:
        return []

    doc = nlp(cleaned_text)

    sentences = []
    for sentence in doc.sents:
        sentence_text = sentence.text.strip()
        if sentence_text:
            sentences.append(sentence_text)

    return sentences


def tokenize_text(text: str) -> list[str]:
    cleaned_text = clean_text(text)

    if not cleaned_text:
        return []

    doc = nlp(cleaned_text)

    tokens = []
    for token in doc:
        if not token.is_space and not token.is_punct:
            tokens.append(token.text.lower())

    return tokens


def normalize_text(text: str) -> list[str]:
    cleaned_text = clean_text(text)

    if not cleaned_text:
        return []

    doc = nlp(cleaned_text)

    lemmas = []
    for token in doc:
        if not token.is_space and not token.is_punct:
            lemmas.append(token.lemma_.lower())

    return lemmas