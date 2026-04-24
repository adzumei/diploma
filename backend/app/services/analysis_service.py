def contains_any_keyword(text: str, keywords: list[str]) -> bool:
    text_lower = text.lower()

    for keyword in keywords:
        if keyword in text_lower:
            return True

    return False


def calculate_final_decision(total_score: int) -> str:
    if 80 <= total_score <= 100:
        return "принять"
    if 51 <= total_score <= 79:
        return "доработать"
    return "отклонить"


def analyze_document(raw_text: str, extracted_data: dict) -> dict:
    criteria = []

    goals = extracted_data.get("goals", [])
    tasks = extracted_data.get("tasks", [])
    indicators = extracted_data.get("indicators", [])
    deadlines = extracted_data.get("deadlines", [])
    executors = extracted_data.get("executors", [])

    # 1
    state_keywords = [
        "государственная программа",
        "стратегия",
        "концепция",
        "национальный",
        "развитие"
    ]

    if contains_any_keyword(raw_text, state_keywords):
        score = 9
        comment = "В документе присутствуют признаки связи с государственной программой или стратегическим направлением."
        recommendation = "Сохранять явные ссылки на государственные программы и стратегические документы."
    else:
        score = 4
        comment = "Явные ссылки на государственную программу или стратегический документ выражены слабо."
        recommendation = "Добавить прямое указание на государственную программу, стратегию или концепцию."

    criteria.append({
        "id": 1,
        "name": "Соответствие государственной программе",
        "score": score,
        "comment": comment,
        "recommendation": recommendation
    })

    # 2
    structure_count = 0
    if goals:
        structure_count += 1
    if tasks:
        structure_count += 1
    if indicators:
        structure_count += 1
    if deadlines:
        structure_count += 1
    if executors:
        structure_count += 1

    score = structure_count * 2
    if score == 10:
        comment = "Структура документа представлена полно."
        recommendation = "Поддерживать текущую полноту структуры."
    elif score >= 6:
        comment = "Структура документа в целом сформирована, но некоторые элементы выражены неполно."
        recommendation = "Дополнить отсутствующие структурные элементы."
    else:
        comment = "Структура документа выражена слабо."
        recommendation = "Добавить цели, задачи, показатели, сроки и исполнителей."

    criteria.append({
        "id": 2,
        "name": "Соответствие структуры документа стандарту",
        "score": score,
        "comment": comment,
        "recommendation": recommendation
    })

    # 3
    if goals and indicators:
        score = 9
        comment = "Цели и результаты документа прослеживаются достаточно согласованно."
        recommendation = "Сохранить привязку целей к измеримым результатам."
    elif goals or indicators:
        score = 5
        comment = "Связь целей и результатов прослеживается частично."
        recommendation = "Усилить связь целей с конкретными результатами и показателями."
    else:
        score = 2
        comment = "Связь целей и результатов практически не выявлена."
        recommendation = "Добавить цели и ожидаемые результаты."

    criteria.append({
        "id": 3,
        "name": "Связь целей и результатов",
        "score": score,
        "comment": comment,
        "recommendation": recommendation
    })

    # 4
    if goals and tasks:
        score = 9
        comment = "Цели и задачи документа логически связаны."
        recommendation = "Сохранить текущую логическую связь целей и задач."
    elif goals or tasks:
        score = 5
        comment = "Цели и задачи представлены частично."
        recommendation = "Сделать связь целей и задач более явной."
    else:
        score = 2
        comment = "Цели и задачи не выделены в достаточной степени."
        recommendation = "Добавить отдельные формулировки целей и задач."

    criteria.append({
        "id": 4,
        "name": "Связь целей и задач",
        "score": score,
        "comment": comment,
        "recommendation": recommendation
    })

    # 5
    measures_keywords = [
        "меры",
        "мероприятия",
        "действия",
        "шаги",
        "реализация"
    ]

    if tasks and contains_any_keyword(raw_text, measures_keywords):
        score = 8
        comment = "Задачи связаны с мерами или мероприятиями по реализации."
        recommendation = "Сохранять детализацию мер по каждой задаче."
    elif contains_any_keyword(raw_text, measures_keywords):
        score = 5
        comment = "Меры упоминаются, но связь с задачами выражена не полностью."
        recommendation = "Привязать каждую меру к конкретной задаче."
    else:
        score = 2
        comment = "Меры реализации практически не выявлены."
        recommendation = "Добавить план мер или мероприятий по задачам."

    criteria.append({
        "id": 5,
        "name": "Связь задач и мер",
        "score": score,
        "comment": comment,
        "recommendation": recommendation
    })

    # 6
    if tasks and indicators:
        score = 9
        comment = "Задачи и показатели документа взаимосвязаны."
        recommendation = "Сохранить связь задач с измеримыми показателями."
    elif tasks or indicators:
        score = 5
        comment = "Связь задач и показателей прослеживается частично."
        recommendation = "Добавить показатели для каждой ключевой задачи."
    else:
        score = 2
        comment = "Задачи и показатели не выявлены в достаточной степени."
        recommendation = "Добавить задачи и соответствующие показатели."

    criteria.append({
        "id": 6,
        "name": "Связь задач и показателей",
        "score": score,
        "comment": comment,
        "recommendation": recommendation
    })

    # 7
    plan_keywords = [
        "план мер",
        "мероприятия",
        "этапы реализации",
        "дорожная карта"
    ]

    if contains_any_keyword(raw_text, plan_keywords):
        score = 8
        comment = "В документе присутствуют признаки плана мер."
        recommendation = "Сохранить или дополнить план мероприятий конкретными сроками."
    else:
        score = 3
        comment = "План мер в явном виде не обнаружен."
        recommendation = "Добавить отдельный раздел с планом мер или мероприятий."

    criteria.append({
        "id": 7,
        "name": "Наличие плана мер",
        "score": score,
        "comment": comment,
        "recommendation": recommendation
    })

    # 8
    matrix_keywords = [
        "индикатор",
        "индикаторы",
        "показатель",
        "показатели",
        "целевой показатель"
    ]

    if indicators and contains_any_keyword(raw_text, matrix_keywords):
        score = 8
        comment = "Матрица индикаторов или ее признаки присутствуют."
        recommendation = "Сохранить перечень индикаторов и, при необходимости, сделать его более структурированным."
    else:
        score = 3
        comment = "Матрица индикаторов не выражена достаточно явно."
        recommendation = "Добавить отдельный блок с индикаторами и их значениями."

    criteria.append({
        "id": 8,
        "name": "Наличие матрицы индикаторов",
        "score": score,
        "comment": comment,
        "recommendation": recommendation
    })

    # 9
    resource_keywords = [
        "финансирование",
        "бюджет",
        "ресурсы",
        "средства",
        "затраты"
    ]

    if contains_any_keyword(raw_text, resource_keywords):
        score = 8
        comment = "В документе отражены признаки ресурсной обеспеченности."
        recommendation = "Сохранять детализацию финансовых и ресурсных источников."
    else:
        score = 3
        comment = "Ресурсная обеспеченность раскрыта недостаточно."
        recommendation = "Добавить сведения о финансировании, бюджете или других ресурсах."

    criteria.append({
        "id": 9,
        "name": "Ресурсная обеспеченность",
        "score": score,
        "comment": comment,
        "recommendation": recommendation
    })

    # 10
    gender_climate_keywords = [
        "гендер",
        "женщины",
        "мужчины",
        "климат",
        "эколог",
        "устойчивое развитие"
    ]

    if contains_any_keyword(raw_text, gender_climate_keywords):
        score = 8
        comment = "В документе отражены вопросы гендерной политики и/или климатической повестки."
        recommendation = "Сохранять учет гендерных и климатических факторов в документе."
    else:
        score = 3
        comment = "Гендерная политика и климатические аспекты почти не отражены."
        recommendation = "Добавить положения о гендерных и климатических факторах."

    criteria.append({
        "id": 10,
        "name": "Гендерная политика и климат",
        "score": score,
        "comment": comment,
        "recommendation": recommendation
    })

    total_score = sum(item["score"] for item in criteria)
    final_decision = calculate_final_decision(total_score)

    return {
        "criteria": criteria,
        "totalScore": total_score,
        "finalDecision": final_decision
    }