from fastapi import APIRouter, Header
from collections import defaultdict
from CommentRating import get_current_user_optional
from Supabase import supabase
import pickle
import numpy as np
import os

router = APIRouter(
    prefix="/recommendations",
    tags=["Recommendations"]
)

MODEL_PATH = "ml/recommender.pkl"

model = None

def load_model(force=False):
    global model
    if force or model is None:
        if os.path.exists(MODEL_PATH):
            with open(MODEL_PATH, "rb") as f:
                model = pickle.load(f)

load_model()

def get_popular_movies(limit: int = 20):
    res = (
        supabase.table("user_movie_interactions")
        .select("movie_id, interaction_score")
        .execute()
    )

    scores = defaultdict(float)
    for row in res.data or []:
        scores[row["movie_id"]] += row["interaction_score"]

    top_ids = sorted(scores, key=scores.get, reverse=True)[:limit]
    if not top_ids:
        return {"status": "success", "data": []}

    movies_res = (
        supabase.table("movies")
        .select("*")
        .in_("id", top_ids)
        .execute()
    )

    return {"status": "success", "data": movies_res.data}

def get_top_user_movies(user_id: str, limit: int = 5):
    res = (
        supabase.table("user_movie_interactions")
        .select("movie_id, interaction_score")
        .eq("user_id", user_id)
        .order("interaction_score", desc=True)
        .limit(limit)
        .execute()
    )
    return res.data or []

def extract_genres_from_movies(movie_ids: list[int]):
    res = (
        supabase.table("movies")
        .select("id, genres")
        .in_("id", movie_ids)
        .execute()
    )

    genres = set()
    for m in res.data or []:
        if m["genres"]:
            for g in m["genres"].split(","):
                genres.add(g.strip().lower())

    return list(genres)

def recommend_by_ai(user_id: str, seen_movie_ids: set, limit: int = 50):
    if not model:
        return []

    if user_id not in model["user_enc"].classes_:
        return []

    u = model["user_enc"].transform([user_id])[0]
    user_vec = model["user_latent"][u]

    scores = np.dot(model["movie_latent"], user_vec)
    sorted_indices = np.argsort(scores)[::-1]

    result = []
    for idx in sorted_indices:
        movie_id = model["movie_enc"].inverse_transform([idx])[0]

        if movie_id in seen_movie_ids:
            continue

        result.append((movie_id, scores[idx]))
        if len(result) == limit:
            break

    return result  # [(movie_id, ai_score)]

def get_user_person_preferences(user_id: str):
    res = (
        supabase.table("user_person_interactions")
        .select("person_id, person_type")
        .eq("user_id", user_id)
        .execute()
    )
    return res.data or []

def rerank_with_person(ai_movies, user_persons):
    ACTOR_BOOST = 0.2
    DIRECTOR_BOOST = 0.3
    AI_WEIGHT = 0.8

    person_set = {(p["person_id"], p["person_type"]) for p in user_persons}
    movie_ids = [m[0] for m in ai_movies]

    # Batch actors
    actors_map = defaultdict(list)
    actors_res = (
        supabase.table("movies_actors")
        .select("movie_id, actor_id")
        .in_("movie_id", movie_ids)
        .execute()
    )

    for r in actors_res.data or []:
        actors_map[r["movie_id"]].append(r["actor_id"])

    # Batch directors
    directors_res = (
        supabase.table("movies")
        .select("id, director_id")
        .in_("id", movie_ids)
        .execute()
    )

    director_map = {
        d["id"]: d["director_id"]
        for d in (directors_res.data or [])
    }

    final_scores = {}

    for movie_id, ai_score in ai_movies:
        score = ai_score * AI_WEIGHT

        for actor_id in actors_map.get(movie_id, []):
            if (actor_id, "actor") in person_set:
                score += ACTOR_BOOST

        director_id = director_map.get(movie_id)
        if director_id and (director_id, "director") in person_set:
            score += DIRECTOR_BOOST

        final_scores[movie_id] = score

    return sorted(final_scores, key=final_scores.get, reverse=True)

@router.get("/")
def recommend_movies(limit: int = 20, authorization: str = Header(None)):
    user = get_current_user_optional(authorization)
    if not user:
        return get_popular_movies(limit)

    user_id = user["id"]

    WATCH_THRESHOLD = 3.0

    seen_res = (
        supabase.table("user_movie_interactions")
        .select("movie_id, interaction_score")
        .eq("user_id", user_id)
        .execute()
    )

    seen_movie_ids = {
        r["movie_id"]
        for r in (seen_res.data or [])
        if r["interaction_score"] >= WATCH_THRESHOLD
    }

    ai_movies = recommend_by_ai(user_id, seen_movie_ids)

    if not ai_movies:
        return get_popular_movies(limit)

    user_persons = get_user_person_preferences(user_id)

    ranked_ids = rerank_with_person(ai_movies, user_persons)[:limit]

    movies_res = (
        supabase.table("movies")
        .select("*")
        .in_("id", ranked_ids)
        .execute()
    )

    return {"status": "success", "data": movies_res.data}

