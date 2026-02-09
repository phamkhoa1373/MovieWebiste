from fastapi import APIRouter, HTTPException, Header, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, conint
from datetime import datetime
from uuid import UUID
from Sentiment import analyze_sentiment
from Supabase import supabase

router = APIRouter(
    prefix="/movies",
    tags=["Comment & Rating"]
)

class CommentIn(BaseModel):
    content: str
    parent_id: str | None = None

class RatingRequest(BaseModel):
    movie_id: int
    rating: conint(ge=1, le=5)

class CommentUpdate(BaseModel):
    content: str

def get_current_user_optional(authorization: str | None):
    if not authorization:
        return None

    token = authorization.replace("Bearer ", "").strip()
    if not token:
        return None

    try:
        user_res = supabase.auth.get_user(token)
        if not user_res or not user_res.user:
            return None
        return {"id": user_res.user.id}
    except Exception:
        return None

def require_user(authorization: str | None):
    user = get_current_user_optional(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return user


@router.post("/{movie_id}/comments")
def add_comment(
    movie_id: int,
    data: CommentIn,
    authorization: str = Header(None)
):
    user = require_user(authorization)

    if not data.content.strip():
        raise HTTPException(status_code=400, detail="Content is required")

    sentiment, sentiment_score = analyze_sentiment(data.content)

    supabase.table("comments").insert({
        "movie_id": movie_id,
        "user_id": user["id"],
        "parent_id": data.parent_id,
        "content": data.content,
        "sentiment": sentiment,
        "sentiment_score": sentiment_score
    }).execute()

    return {"status": "success"}

@router.get("/{movie_id}/comments")
def get_comments(movie_id: int):
    # 1️⃣ Lấy comments
    res = (
        supabase.table("comments")
        .select("id, content, parent_id, created_at, user_id")
        .eq("movie_id", movie_id)
        .order("created_at")
        .execute()
    )

    comments = res.data or []

    if not comments:
        return {"status": "success", "data": []}

    # 2️⃣ Lấy user profile
    user_ids = list({c["user_id"] for c in comments})

    users_res = (
        supabase.table("users")
        .select("id, username, avatar_url")
        .in_("id", user_ids)
        .execute()
    )

    users_map = {u["id"]: u for u in users_res.data}

    # 3️⃣ Map user + replies
    comment_map = {}
    roots = []

    for c in comments:
        c["user"] = users_map.get(c["user_id"])
        c["replies"] = []
        comment_map[c["id"]] = c

    for c in comments:
        if c["parent_id"]:
            parent = comment_map.get(c["parent_id"])
            if parent:
                parent["replies"].append(c)
        else:
            roots.append(c)

    return {
        "status": "success",
        "data": roots
    }
    
@router.delete("/comments/{comment_id}")
def delete_comment(
    comment_id: UUID,
    authorization: str = Header(None)
):
    user = require_user(authorization)

    # 1️⃣ kiểm tra comment tồn tại
    res = (
        supabase.table("comments")
        .select("id, user_id")
        .eq("id", str(comment_id))
        .single()
        .execute()
    )

    if not res.data:
        raise HTTPException(status_code=404, detail="Comment not found")

    # 2️⃣ chỉ chủ comment mới được xoá
    if res.data["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    # 3️⃣ xoá comment (reply tự xoá)
    supabase.table("comments").delete().eq("id", str(comment_id)).execute()

    return {"status": "success"}

@router.put("/comments/{comment_id}")
def update_comment(
    comment_id: UUID,
    data: CommentUpdate,
    authorization: str = Header(None)
):
    user = require_user(authorization)

    if not data.content.strip():
        raise HTTPException(status_code=400, detail="Content is required")

    # 1️⃣ Lấy comment cũ + kiểm tra quyền
    res = (
        supabase.table("comments")
        .select("id, user_id, sentiment_score")
        .eq("id", str(comment_id))
        .single()
        .execute()
    )

    if not res.data:
        raise HTTPException(status_code=404, detail="Comment not found")

    if res.data["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    old_score = res.data.get("sentiment_score", 0)

    # 2️⃣ Phân tích sentiment mới
    sentiment, new_score = analyze_sentiment(data.content)

    # 3️⃣ Update comment
    supabase.table("comments").update({
        "content": data.content,
        "sentiment": sentiment,
        "sentiment_score": new_score
    }).eq("id", str(comment_id)).execute()

    # 4️⃣ Cập nhật lại interaction (diff score)
    supabase.rpc("update_comment_sentiment_diff", {
        "p_comment_id": str(comment_id),
        "p_old_score": old_score,
        "p_new_score": new_score
    }).execute()

    return {"status": "success"}

@router.post("/{movie_id}/rate")
def rate_movie(
    movie_id: int,
    data: RatingRequest,
    authorization: str = Header(None)
):
    user = require_user(authorization)

    if data.movie_id != movie_id:
        raise HTTPException(status_code=400, detail="Movie ID mismatch")

    try:
        # Upsert rating
        supabase.table("ratings").upsert(
            {
                "user_id": user["id"],
                "movie_id": movie_id,
                "rating": data.rating,
                "updated_at": datetime.utcnow().isoformat()
            },
            on_conflict="user_id,movie_id"
        ).execute()

        # Cập nhật tổng và trung bình cho movies
        res = (
            supabase.table("ratings")
            .select("rating")
            .eq("movie_id", movie_id)
            .execute()
        )
        ratings = res.data or []
        total = len(ratings)
        average = round(sum(r["rating"] for r in ratings)/total, 1) if total else 0

        supabase.table("movies").update(
            {
                "rating": average,
                "rating_count": total
            }
        ).eq("id", movie_id).execute()

        return {"status": "success"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{movie_id}/rating-summary")
def get_rating_summary(movie_id: int):
    res = (
        supabase.table("ratings")
        .select("rating")
        .eq("movie_id", movie_id)
        .execute()
    )

    ratings = res.data or []

    if not ratings:
        return {
            "average": 0,
            "total": 0
        }

    total = len(ratings)
    average = round(
        sum(r["rating"] for r in ratings) / total,
        1
    )

    return {
        "average": average,
        "total": total
    }

@router.get("/{movie_id}/my-rating")
def get_my_rating(
    movie_id: int,
    authorization: str = Header(None)
):
    user = get_current_user_optional(authorization)
    if not user:
        return {"rating": 0}

    res = (
        supabase.table("ratings")
        .select("rating")
        .eq("movie_id", movie_id)
        .eq("user_id", user["id"])
        .limit(1)
        .execute()
    )

    if res.data:
        return {"rating": res.data[0]["rating"]}

    return {"rating": 0}
