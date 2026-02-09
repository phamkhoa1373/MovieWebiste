from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import requests
from typing import Optional
from ActorDirector import router as actor_router, upload_router, director_router
from Movies import router as movies_router
from CommentRating import router as comment_rating_router
from Favourite import router as favourite_router
from pydantic import BaseModel
from Auth import router as auth_router
from UserInteraction import router as interaction_router
from Recommendation import router as recommendation_router
from Genres import router as admin_genre_router
from Supabase import supabase
from Bunny import (
    BUNNY_STORAGE_ZONE,
    BUNNY_STORAGE_UPLOAD_URL,
    BUNNY_STORAGE_PUBLIC_URL,
    BUNNY_STORAGE_API_KEY,
    BUNNY_STREAM_LIBRARY_ID,
    BUNNY_STREAM_API_KEY,
    BUNNY_STREAM_API_URL,
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(actor_router)
app.include_router(upload_router)
app.include_router(director_router)
app.include_router(movies_router)
app.include_router(comment_rating_router)
app.include_router(favourite_router)
app.include_router(auth_router)
app.include_router(interaction_router)
app.include_router(recommendation_router)
app.include_router(admin_genre_router)

@app.get("/")
def root():
    return {"message": "Backend is running!"}

@app.get("/genres")
def get_genres():
    try:
        data = supabase.table("genres").select("*").execute()
        return data.data
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
    
@app.get("/countries")
def get_countries():
    try:
        data = supabase.table("countries").select("*").execute()
        if not hasattr(data, "data"):
            raise HTTPException(status_code=500, detail="Lỗi Supabase trả về dữ liệu không hợp lệ")
        return data.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ---------------- UPLOAD EPISODE VIDEO ----------------
@app.post("/episodes/upload")
async def upload_episode(
    file: UploadFile = File(...),
    movie_id: int = Form(...),
    episode_number: int = Form(...),
):
    try:
        # Kiểm tra movie tồn tại & là series
        movie = (
            supabase.table("movies")
            .select("id, movie_type")
            .eq("id", movie_id)
            .single()
            .execute()
        )

        if not movie.data:
            return JSONResponse(404, {"error": "Movie không tồn tại"})

        if movie.data["movie_type"] != "series":
            return JSONResponse(400, {"error": "Chỉ được upload tập cho phim bộ"})

        # Upload Bunny Stream
        video_bytes = await file.read()

        init_res = requests.post(
            BUNNY_STREAM_API_URL,
            headers={"AccessKey": BUNNY_STREAM_API_KEY},
            json={"title": f"{movie_id}-episode-{episode_number}"}
        )

        if init_res.status_code not in (200, 201):
            return JSONResponse(500, {"error": "Không tạo được video Bunny"})

        episode_guid = init_res.json()["guid"]

        upload_res = requests.put(
            f"{BUNNY_STREAM_API_URL}/{episode_guid}",
            headers={
                "AccessKey": BUNNY_STREAM_API_KEY,
                "Content-Type": "video/mp4"
            },
            data=video_bytes
        )

        if upload_res.status_code not in (200, 201):
            return JSONResponse(500, {"error": "Upload Bunny thất bại"})

        episode_url = (
            f"https://iframe.mediadelivery.net/play/"
            f"{BUNNY_STREAM_LIBRARY_ID}/{episode_guid}"
        )

        return {
            "status": "success",
            "episode_url": episode_url
        }

    except Exception as e:
        return JSONResponse(500, {"error": str(e)})

class EpisodeCreate(BaseModel):
    movie_id: int
    episode_number: int
    episode_url: str

# ---------------- INSERT EPISODE ----------------
@app.post("/episodes")
def add_episode(payload: EpisodeCreate):
    try:
        # Kiểm tra movie
        movie = (
            supabase.table("movies")
            .select("id, movie_type")
            .eq("id", payload.movie_id)
            .single()
            .execute()
        )

        if not movie.data:
            return JSONResponse(404, {"error": "Movie không tồn tại"})

        if movie.data["movie_type"] != "series":
            return JSONResponse(400, {"error": "Chỉ được thêm tập cho phim bộ"})

        res = supabase.table("episodes").insert({
            "movie_id": payload.movie_id,
            "episode_number": payload.episode_number,
            "episode_url": payload.episode_url,
        }).execute()

        if not res.data:
            return JSONResponse(500, {"error": "Lưu episode thất bại"})

        return {
            "status": "success",
            "data": res.data[0]
        }

    except Exception as e:
        if "duplicate" in str(e).lower():
            return JSONResponse(400, {"error": "Số tập đã tồn tại"})
        return JSONResponse(500, {"error": str(e)})
    # ---------------- GET EPISODES BY MOVIE ----------------
@app.get("/episodes/{movie_id}")
def get_episodes(movie_id: int):
    try:
        res = (
            supabase.table("episodes")
            .select("*")
            .eq("movie_id", movie_id)
            .order("episode_number")
            .execute()
        )
        return res.data
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )
# ---------------- GET EPISODES BY MOVIE ----------------
@app.get("/episodes/{movie_id}")
def get_episodes(movie_id: int):
    try:
        res = (
            supabase.table("episodes")
            .select("*")
            .eq("movie_id", movie_id)
            .order("episode_number")
            .execute()
        )
        return res.data
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )
@app.delete("/episodes/{episode_id}")
def delete_episode(episode_id: int):
    try:
        # 1. Lấy episode
        episode_res = (
            supabase.table("episodes")
            .select("*")
            .eq("id", episode_id)
            .single()
            .execute()
        )

        if not episode_res.data:
            return JSONResponse(404, {"error": "Episode không tồn tại"})

        episode = episode_res.data

        # 2. Tách GUID từ episode_url
        # https://iframe.mediadelivery.net/play/{LIBRARY_ID}/{GUID}
        try:
            episode_guid = episode["episode_url"].split("/")[-1]
        except Exception:
            return JSONResponse(400, {"error": "Episode URL không hợp lệ"})

        # 3. Xoá video trên Bunny Stream
        delete_res = requests.delete(
            f"{BUNNY_STREAM_API_URL}/{episode_guid}",
            headers={"AccessKey": BUNNY_STREAM_API_KEY},
        )

        if delete_res.status_code not in (200, 204):
            return JSONResponse(500, {"error": "Xóa video Bunny thất bại"})

        # 4. Xoá episode trong DB
        supabase.table("episodes").delete().eq("id", episode_id).execute()

        return {
            "status": "success",
            "message": "Đã xoá tập phim"
        }

    except Exception as e:
        return JSONResponse(500, {"error": str(e)})
