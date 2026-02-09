from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel
from datetime import datetime 
from Auth import get_user_from_request
from Supabase import supabase

router = APIRouter(prefix="/interactions", tags=["User Interactions"])

class RatingRequest(BaseModel):
    rating: int
    
def upsert_interaction(user_id: str, movie_id: int, data: dict):
    existing = get_interaction(user_id, movie_id)

    if existing:
        supabase.from_("user_movie_interactions") \
            .update(data) \
            .eq("user_id", user_id) \
            .eq("movie_id", movie_id) \
            .execute()
    else:
        supabase.from_("user_movie_interactions") \
            .insert({
                "user_id": user_id,
                "movie_id": movie_id,
                **data
            }) \
            .execute()

def get_interaction(user_id: str, movie_id: int):
    res = (
        supabase
        .from_("user_movie_interactions")
        .select("*")
        .eq("user_id", user_id)
        .eq("movie_id", movie_id)
        .execute()
    )
    return res.data[0] if res.data else None

def movie_exists(movie_id: int):
    res = (
        supabase
        .from_("movies")
        .select("id")
        .eq("id", movie_id)
        .limit(1)
        .execute()
    )
    return bool(res.data)

def get_person_interaction(user_id: str, person_id: int, person_type: str):
    res = (
        supabase
        .from_("user_person_interactions")
        .select("*")
        .eq("user_id", user_id)
        .eq("person_id", person_id)
        .eq("person_type", person_type)
        .execute()
    )
    return res.data[0] if res.data else None


def upsert_person_interaction(user_id: str, person_id: int, person_type: str):
    interaction = get_person_interaction(user_id, person_id, person_type)

    if interaction:
        supabase.from_("user_person_interactions") \
            .update({
                "click_count": interaction["click_count"] + 1,
                "last_click_at": "now()"
            }) \
            .eq("user_id", user_id) \
            .eq("person_id", person_id) \
            .eq("person_type", person_type) \
            .execute()
    else:
        supabase.from_("user_person_interactions") \
            .insert({
                "user_id": user_id,
                "person_id": person_id,
                "person_type": person_type,
                "click_count": 1,
                "last_click_at": "now()"
            }) \
            .execute()
def person_exists(person_id: int, person_type: str):
    table = "actors" if person_type == "actor" else "directors"
    res = (
        supabase
        .from_(table)
        .select("id")
        .eq("id", person_id)
        .single()
        .execute()
    )
    return res.data is not None

@router.post("/click/{movie_id}")
def track_click(movie_id: int, request: Request):
    
    user = get_user_from_request(request)

    interaction = get_interaction(user.id, movie_id)
    click_count = (interaction["click_count"] + 1) if interaction else 1

    upsert_interaction(user.id, movie_id, {"click_count": click_count})

    return {"message": "Click tracked"}

@router.post("/watch/{movie_id}")
def track_watch(movie_id: int, request: Request):
    if not movie_exists(movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")
    
    user = get_user_from_request(request)

    interaction = get_interaction(user.id, movie_id)
    watch_count = (interaction["watch_count"] + 1) if interaction else 1

    upsert_interaction(user.id, movie_id, {"watch_count": watch_count})

    return {"message": "Watch tracked"}

@router.post("/favourite/{movie_id}")
def add_favourite(movie_id: int, request: Request):
    if not movie_exists(movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")
    
    user = get_user_from_request(request)
    upsert_interaction(user.id, movie_id, {"favourite": True})
    return {"message": "Added to favourite"}

@router.post("/unfavourite/{movie_id}")
def remove_favourite(movie_id: int, request: Request):
    if not movie_exists(movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")
    
    user = get_user_from_request(request)
    upsert_interaction(user.id, movie_id, {"favourite": False})
    return {"message": "Removed from favourite"}

@router.post("/rating/{movie_id}")
def rate_movie(movie_id: int, body: RatingRequest, request: Request):
    if not movie_exists(movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")
    
    if not 1 <= body.rating <= 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    user = get_user_from_request(request)
    upsert_interaction(user.id, movie_id, {"rating": body.rating})

    return {"message": "Rating saved"}

@router.post("/comment/{movie_id}")
def track_comment(movie_id: int, request: Request):
    if not movie_exists(movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")

    get_user_from_request(request)

    return {"message": "Comment will be tracked by DB trigger"}

@router.post("/click/actor/{actor_id}")
def track_actor_click(actor_id: int, request: Request):
    if not person_exists(actor_id, "actor"):
        raise HTTPException(status_code=404, detail="Actor not found")

    user = get_user_from_request(request)

    upsert_person_interaction(
        user_id=user.id,
        person_id=actor_id,
        person_type="actor"
    )

    return {"message": "Actor click tracked"}

@router.post("/click/director/{director_id}")
def track_director_click(director_id: int, request: Request):
    if not person_exists(director_id, "director"):
        raise HTTPException(status_code=404, detail="Director not found")

    user = get_user_from_request(request)

    upsert_person_interaction(
        user_id=user.id,
        person_id=director_id,
        person_type="director"
    )

    return {"message": "Director click tracked"}

@router.post("/watch-history/{movie_id}")
def record_watch_history(movie_id: int, request: Request):
    if not movie_exists(movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")

    user = get_user_from_request(request)

    supabase.table("user_watch_history").upsert({
    "user_id": user.id,
    "movie_id": movie_id,
    "watched_at": datetime.utcnow().isoformat()
}, on_conflict="user_id,movie_id").execute()


    return {"message": "Watch history recorded"}

@router.get("/watch-history")
def get_watch_history(request: Request):
    user = get_user_from_request(request)

    history = (
        supabase
        .from_("user_watch_history")
        .select("movie_id, watched_at")
        .eq("user_id", user.id)
        .order("watched_at", desc=True)
        .execute()
        .data
    )

    if not history:
        return []

    movie_ids = list({h["movie_id"] for h in history})

    movies = (
        supabase
        .from_("movies")
        .select("id, title, poster_url")
        .in_("id", movie_ids)
        .execute()
        .data
    )

    movie_map = {m["id"]: m for m in movies}

    return [
        {
            "movie_id": h["movie_id"],
            "watched_at": h["watched_at"],
            "movie": movie_map.get(h["movie_id"])
        }
        for h in history
    ]

@router.post("/{movie_id}/view")
def track_movie_view(movie_id: int):
    try:
        # Lấy views hiện tại
        movie_res = supabase.table("movies").select("views").eq("id", movie_id).single().execute()
        if not movie_res.data:
            raise HTTPException(status_code=404, detail="Movie not found")
        current_views = movie_res.data.get("views") or 0

        # Cập nhật views +1
        supabase.table("movies").update({"views": current_views + 1}).eq("id", movie_id).execute()

        return {"status": "success", "views": current_views + 1}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
