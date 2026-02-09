from transformers import pipeline, AutoTokenizer
import os

MODEL_NAME = "cardiffnlp/twitter-xlm-roberta-base-sentiment"

tokenizer = AutoTokenizer.from_pretrained(
    MODEL_NAME,
    use_fast=False
)

sentiment_pipeline = pipeline(
    "sentiment-analysis",
    model=MODEL_NAME,
    tokenizer=tokenizer,
    device=-1  # CPU
)

def analyze_sentiment(text: str):
    result = sentiment_pipeline(
        text,
        truncation=True,
        max_length=256
    )[0]

    label = result["label"].lower()

    score_map = {
        "positive": 2.0,
        "neutral": 0.5,
        "negative": -1.5
    }

    return label, score_map.get(label, 0)
