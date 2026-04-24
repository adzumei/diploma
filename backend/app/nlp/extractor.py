import re
from app.nlp.preprocessing import split_into_sentences, clean_text


GOAL_KEYWORDS = [
    "цель",
    "цели",
    "основная цель",
    "цель программы",
    "цель документа"
]

TASK_KEYWORDS = [
    "задача",
    "задачи",
    "основные задачи",
    "задачи программы"
]

INDICATOR_KEYWORDS = [
    "показатель",
    "показатели",
    "индикатор",
    "индикаторы",
    "целевой показатель"
]

DEADLINE_KEYWORDS = [
    "срок",
    "сроки",
    "период",
    "до",
    "год",
    "годы",
    "квартал"
]

EXECUTOR_KEYWORDS = [
    "исполнитель",
    "исполнители",
    "ответственный",
    "ответственные",
    "министерство",
    "ведомство",
    "орган"
]


def sentence_contains_keywords(sentence: str, keywords: list[str]) -> bool:
    sentence_lower = sentence.lower()

    for keyword in keywords:
        if keyword in sentence_lower:
            return True

    return False


def extract_goals(text: str) -> list[str]:
    sentences = split_into_sentences(text)
    goals = []

    for sentence in sentences:
        if sentence_contains_keywords(sentence, GOAL_KEYWORDS):
            goals.append(sentence)

    return list(dict.fromkeys(goals))


def extract_tasks(text: str) -> list[str]:
    sentences = split_into_sentences(text)
    tasks = []

    for sentence in sentences:
        if sentence_contains_keywords(sentence, TASK_KEYWORDS):
            tasks.append(sentence)

    return list(dict.fromkeys(tasks))


def extract_indicators(text: str) -> list[str]:
    sentences = split_into_sentences(text)
    indicators = []

    for sentence in sentences:
        if sentence_contains_keywords(sentence, INDICATOR_KEYWORDS):
            indicators.append(sentence)

    return list(dict.fromkeys(indicators))


def extract_deadlines(text: str) -> list[str]:
    sentences = split_into_sentences(text)
    deadlines = []

    year_pattern = r"\b20\d{2}\b"
    quarter_pattern = r"\b[IVX]{1,4}\s+квартал\b"

    for sentence in sentences:
        sentence_lower = sentence.lower()

        if sentence_contains_keywords(sentence, DEADLINE_KEYWORDS):
            deadlines.append(sentence)
            continue

        if re.search(year_pattern, sentence):
            deadlines.append(sentence)
            continue

        if re.search(quarter_pattern, sentence, re.IGNORECASE):
            deadlines.append(sentence)

    return list(dict.fromkeys(deadlines))


def extract_executors(text: str) -> list[str]:
    sentences = split_into_sentences(text)
    executors = []

    for sentence in sentences:
        if sentence_contains_keywords(sentence, EXECUTOR_KEYWORDS):
            executors.append(sentence)

    return list(dict.fromkeys(executors))


def extract_document_structure(text: str) -> dict:
    cleaned_text = clean_text(text)

    return {
        "goals": extract_goals(cleaned_text),
        "tasks": extract_tasks(cleaned_text),
        "indicators": extract_indicators(cleaned_text),
        "deadlines": extract_deadlines(cleaned_text),
        "executors": extract_executors(cleaned_text),
    }