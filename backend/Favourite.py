from fastapi import APIRouter, Depends, HTTPException, Header
from Supabase import supabase

router = APIRouter(tags=["Favourite"])


# LẤY USER ID TỪ TOKEN
def get_current_user_id(authorization: str = Header(...)):
    try:
        token = authorization.split(" ")[1]
        user = supabase.auth.get_user(token)
        return user.user.id
    except Exception:
        raise HTTPException(status_code=401, detail="Unauthorized")

# TOGGLE FAVOURITE
@router.post("/favorites/{movie_id}")
def toggle_favorite(
    movie_id: int,
    user_id: str = Depends(get_current_user_id)
):
    # kiểm tra đã favourite chưa
    existing = supabase.table("favorite_movies") \
        .select("id") \
        .eq("user_id", user_id) \
        .eq("movie_id", movie_id) \
        .execute()

    # nếu đã tồn tại → xoá
    if existing.data:
        supabase.table("favorite_movies") \
            .delete() \
            .eq("user_id", user_id) \
            .eq("movie_id", movie_id) \
            .execute()

        return {
            "favorite": False,
            "message": "Removed from favorites"
        }

    # nếu chưa → thêm
    supabase.table("favorite_movies").insert({
        "user_id": user_id,
        "movie_id": movie_id
    }).execute()

    return {
        "favorite": True,
        "message": "Added to favorites"
    }

# CHECK ĐÃ FAVOURITE CHƯA
@router.get("/favorites/{movie_id}/check")
def check_favorite(
    movie_id: int,
    user_id: str = Depends(get_current_user_id)
):
    result = supabase.table("favorite_movies") \
        .select("id") \
        .eq("user_id", user_id) \
        .eq("movie_id", movie_id) \
        .execute()

    return {
        "favorite": bool(result.data)
    }

# LẤY DANH SÁCH PHIM YÊU THÍCH
@router.get("/favorites")
def get_favorites(
    user_id: str = Depends(get_current_user_id)
):
    favorites = supabase.table("favorite_movies") \
        .select("movie_id") \
        .eq("user_id", user_id) \
        .execute()

    movie_ids = [f["movie_id"] for f in favorites.data]

    if not movie_ids:
        return []

    movies = supabase.table("movies") \
        .select("*") \
        .in_("id", movie_ids) \
        .execute()

    return movies.data

# XOÁ FAVORITE (OPTIONAL)
@router.delete("/favorites/{movie_id}")
def remove_favorite(
    movie_id: int,
    user_id: str = Depends(get_current_user_id)
):
    supabase.table("favorite_movies") \
        .delete() \
        .eq("user_id", user_id) \
        .eq("movie_id", movie_id) \
        .execute()

    return {
        "message": "Favorite removed"
    }
