from fastapi import APIRouter, Header, UploadFile, File, Form, Query, HTTPException
from fastapi.responses import JSONResponse
import requests
from typing import List, Optional
import json
from collections import defaultdict
from CommentRating import get_current_user_optional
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

router = APIRouter(
    prefix="/movies",
    tags=["Movies"]
)

def extract_guid(url: str | None):
    if not url:
        return None
    return url.split("/")[-1]

@router.post("/upload-media")
async def upload_media(
    poster: UploadFile | None = File(None),
    trailer: UploadFile | None = File(None),
    movie: UploadFile | None = File(None),

    old_poster_url: str | None = Form(None),
    old_trailer_url: str | None = Form(None),
    old_movie_url: str | None = Form(None),
):
    try:
        result = {}

        def extract_filename(url: str | None):
            if not url:
                return None
            return url.split("/")[-1]

        def extract_guid(url: str | None):
            if not url:
                return None
            return url.rstrip("/").split("/")[-1]

        # ========= XOÁ MEDIA CŨ (CHỈ KHI CÓ FILE MỚI) =========
        if poster and old_poster_url:
            filename = extract_filename(old_poster_url)
            requests.delete(
                f"{BUNNY_STORAGE_UPLOAD_URL}/{filename}",
                headers={"AccessKey": BUNNY_STORAGE_API_KEY},
            )

        if trailer and old_trailer_url:
            guid = extract_guid(old_trailer_url)
            requests.delete(
                f"{BUNNY_STREAM_API_URL}/{guid}",
                headers={"AccessKey": BUNNY_STREAM_API_KEY},
            )

        if movie and old_movie_url:
            guid = extract_guid(old_movie_url)
            requests.delete(
                f"{BUNNY_STREAM_API_URL}/{guid}",
                headers={"AccessKey": BUNNY_STREAM_API_KEY},
            )

        # ========= UPLOAD POSTER =========
        if poster:
            data = await poster.read()
            requests.put(
                f"{BUNNY_STORAGE_UPLOAD_URL}/{poster.filename}",
                data=data,
                headers={"AccessKey": BUNNY_STORAGE_API_KEY},
            )
            result["poster_url"] = f"{BUNNY_STORAGE_PUBLIC_URL}/{poster.filename}"

        # ========= UPLOAD TRAILER =========
        if trailer:
            init = requests.post(
                BUNNY_STREAM_API_URL,
                headers={"AccessKey": BUNNY_STREAM_API_KEY},
                json={"title": trailer.filename},
            ).json()

            guid = init["guid"]
            requests.put(
                f"{BUNNY_STREAM_API_URL}/{guid}",
                headers={
                    "AccessKey": BUNNY_STREAM_API_KEY,
                    "Content-Type": "video/mp4",
                },
                data=await trailer.read(),
            )

            result["trailer_url"] = (
                f"https://iframe.mediadelivery.net/play/"
                f"{BUNNY_STREAM_LIBRARY_ID}/{guid}"
            )

        # ========= UPLOAD MOVIE =========
        if movie:
            init = requests.post(
                BUNNY_STREAM_API_URL,
                headers={"AccessKey": BUNNY_STREAM_API_KEY},
                json={"title": movie.filename},
            ).json()

            guid = init["guid"]
            requests.put(
                f"{BUNNY_STREAM_API_URL}/{guid}",
                headers={
                    "AccessKey": BUNNY_STREAM_API_KEY,
                    "Content-Type": "video/mp4",
                },
                data=await movie.read(),
            )

            result["movie_url"] = (
                f"https://iframe.mediadelivery.net/play/"
                f"{BUNNY_STREAM_LIBRARY_ID}/{guid}"
            )

        return {"status": "success", "data": result}

    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.post("/create")
def create_movie(
    title: str = Form(...),
    year: int = Form(...),
    description: str = Form(...),
    genres: str = Form(...),
    country: str = Form(...),
    poster_url: str = Form(...),
    trailer_url: str = Form(...),
    movie_url: Optional[str] = Form(None),
    actors: str = Form(...),
    director: str = Form(...),
    movie_type: str = Form(...),
):
    try:
        try:
            genres_list = json.loads(genres)
            actors_list = json.loads(actors)

            if not isinstance(genres_list, list):
                raise ValueError("Genres phải là danh sách")
            if not isinstance(actors_list, list):
                raise ValueError("Actors phải là danh sách")

        except Exception as e:
            return JSONResponse(status_code=400, content={"error": f"Invalid JSON: {e}"})

        if movie_type not in ("single", "series"):
            return JSONResponse(
                status_code=400,
                content={"error": "movie_type phải là 'single' hoặc 'series'"},
            )

        country_name = country.strip()
        if not country_name:
            return JSONResponse(
                status_code=400, content={"error": "Country không được bỏ trống"}
            )

        country_res = (
            supabase.table("countries")
            .select("*")
            .eq("name", country_name)
            .single()
            .execute()
        )
        if not country_res.data:
            return JSONResponse(
                status_code=400,
                content={"error": "Country không tồn tại trong database"},
            )

        country_id = country_res.data["id"]

        director_name = director.strip()
        if not director_name:
            return JSONResponse(
                status_code=400, content={"error": "Director không được bỏ trống"}
            )

        director_res = (
            supabase.table("directors")
            .select("*")
            .eq("name", director_name)
            .single()
            .execute()
        )

        if director_res.data:
            director_id = director_res.data["id"]
        else:
            new_director = (
                supabase.table("directors")
                .insert({"name": director_name})
                .execute()
            )
            director_id = new_director.data[0]["id"]

        movie_data = {
            "title": title,
            "year": year,
            "description": description,
            "genres": genres_list,
            "poster_url": poster_url,
            "trailer_url": trailer_url,
            "movie_url": movie_url,
            "director_id": director_id,
            "country_id": country_id,
            "movie_type": movie_type,
        }

        res = supabase.table("movies").insert(movie_data).execute()
        if not res.data:
            return JSONResponse(
                status_code=500, content={"error": "Insert movie thất bại"}
            )

        movie_id = res.data[0]["id"]

        for actor_name in actors_list:
            actor_res = (
                supabase.table("actors")
                .select("*")
                .eq("name", actor_name)
                .single()
                .execute()
            )
            if actor_res.data:
                supabase.table("movies_actors").insert(
                    {"movie_id": movie_id, "actor_id": actor_res.data["id"]}
                ).execute()

        full_movie = get_movie_detail(movie_id)
        if hasattr(full_movie, "status_code") and full_movie.status_code != 200:
            return full_movie
            
        return {"status": "success", "data": [full_movie["data"]]}

    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.patch("/{movie_id}")
def patch_movie(
    movie_id: int,
    title: Optional[str] = Form(None),
    year: Optional[int] = Form(None),
    description: Optional[str] = Form(None),
    genres: Optional[str] = Form(None),
    poster_url: Optional[str] = Form(None),
    trailer_url: Optional[str] = Form(None),
    movie_url: Optional[str] = Form(None),
    country_id: Optional[int] = Form(None),
):
    try:
        update_data = {}

        if title is not None:
            update_data["title"] = title
        if year is not None:
            update_data["year"] = year
        if description is not None:
            update_data["description"] = description
        if genres is not None:
            update_data["genres"] = json.loads(genres)
        if poster_url is not None:
            update_data["poster_url"] = poster_url
        if trailer_url is not None:
            update_data["trailer_url"] = trailer_url
        if movie_url is not None:
            update_data["movie_url"] = movie_url
        if country_id is not None:
            update_data["country_id"] = country_id

        if not update_data:
            return JSONResponse(
                status_code=400,
                content={"error": "Không có dữ liệu để update"},
            )

        supabase.table("movies").update(update_data).eq("id", movie_id).execute()

        full_movie = get_movie_detail(movie_id)
        if hasattr(full_movie, "status_code") and full_movie.status_code != 200:
            return full_movie
            
        return {"status": "success", "data": full_movie["data"]}

    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.put("/update/{movie_id}")
def update_movie(
    movie_id: int,
    title: str = Form(...),
    year: int = Form(...),
    description: Optional[str] = Form(None),
    genres: Optional[str] = Form(None),
    poster_url: Optional[str] = Form(None),
    trailer_url: Optional[str] = Form(None),
    movie_url: Optional[str] = Form(None),
    actors: Optional[str] = Form(None),
    directors: Optional[str] = Form(None),
    country_id: Optional[int] = Form(None),
):
    try:
        old = (
            supabase.table("movies")
            .select("*")
            .eq("id", movie_id)
            .single()
            .execute()
        )
        if not old.data:
            return JSONResponse(status_code=404, content={"error": "Movie không tồn tại"})

        try:
            genres_list = json.loads(genres) if genres else []
            actor_names = json.loads(actors) if actors else []
            director_names = json.loads(directors) if directors else []
        except Exception:
            return JSONResponse(status_code=400, content={"error": "JSON không hợp lệ"})

        new_data = {
            "title": title,
            "year": year,
            "description": description or "",
            "genres": genres_list,
        }

        if country_id is not None:
            new_data["country_id"] = country_id

        if poster_url:
            new_data["poster_url"] = poster_url
        if trailer_url:
            new_data["trailer_url"] = trailer_url
        if movie_url:
            new_data["movie_url"] = movie_url

        if director_names:
            director_res = (
                supabase.table("directors")
                .select("*")
                .eq("name", director_names[0])
                .single()
                .execute()
            )
            if director_res.data:
                new_data["director_id"] = director_res.data["id"]

        supabase.table("movies").update(new_data).eq("id", movie_id).execute()

        supabase.table("movies_actors").delete().eq("movie_id", movie_id).execute()
        for name in actor_names:
            act_res = (
                supabase.table("actors")
                .select("*")
                .eq("name", name)
                .single()
                .execute()
            )
            if act_res.data:
                supabase.table("movies_actors").insert(
                    {"movie_id": movie_id, "actor_id": act_res.data["id"]}
                ).execute()

        # Tái sử dụng logic lấy chi tiết để trả về object đầy đủ info (actors, directors, country)
        full_movie_res = get_movie_detail(movie_id)
        if hasattr(full_movie_res, "status_code") and full_movie_res.status_code != 200:
            return full_movie_res
            
        return {"status": "success", "data": full_movie_res["data"]}

    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.get("")
def get_movies(
    search: Optional[str] = None,
    movie_type: Optional[str] = None,
    genres: Optional[str] = Query(None),
    sort: Optional[str] = Query(
        None, regex="^(default|year_asc|year_desc|views_asc|views_desc)$"
    ),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
):
    try:
        offset = (page - 1) * limit

        def apply_filters(q):
            if search and search.strip():
                q = q.ilike("title", f"%{search.strip()}%")

            if movie_type:
                if movie_type not in ("single", "series"):
                    raise ValueError("movie_type không hợp lệ")
                q = q.eq("movie_type", movie_type)

            if genres:
                genre_list = [g.strip() for g in genres.split(",") if g.strip()]
                genre_names = []
                for g_item in genre_list:
                    if g_item.isdigit():
                        res = supabase.table("genres").select("name").eq("id", int(g_item)).execute()
                        if res.data:
                            genre_names.append(res.data[0]["name"])
                    else:
                        # Nếu là text (name) thì dùng luôn
                        genre_names.append(g_item)

                for name in genre_names:
                    q = q.ilike("genres", f"%{name}%")

            return q

        # ===== COUNT =====
        total = (
            apply_filters(
                supabase.table("movies").select("id", count="exact")
            )
            .execute()
            .count
            or 0
        )

        # ===== DATA =====
        query = apply_filters(
            supabase.table("movies").select(
                "id, title, year, description, genres, poster_url, trailer_url, "
                "movie_url, director_id, views, rating, rating_count, "
                "country_id, movie_type"
            )
        ).limit(limit).offset(offset)

        # ===== SORT =====
        if sort == "year_asc":
            query = query.order("year", desc=False)
        elif sort == "year_desc":
            query = query.order("year", desc=True)
        elif sort == "views_asc":
            query = query.order("views", desc=False)
        elif sort == "views_desc":
            query = query.order("views", desc=True)
        else:
            query = query.order("created_at", desc=True)

        movies = query.execute().data or []

        # POPULATE RELATIONS (QUAN TRỌNG)
        for movie in movies:
            # ===== country =====
            movie["country"] = None
            if movie.get("country_id"):
                res = (
                    supabase.table("countries")
                    .select("id, name")
                    .eq("id", movie["country_id"])
                    .single()
                    .execute()
                )
                if res.data:
                    movie["country"] = res.data

            # ===== directors =====
            movie["directors"] = []
            if movie.get("director_id"):
                res = (
                    supabase.table("directors")
                    .select("*")
                    .eq("id", movie["director_id"])
                    .single()
                    .execute()
                )
                if res.data:
                    movie["directors"].append(res.data)

            # ===== actors =====
            movie["actors"] = []
            links = (
                supabase.table("movies_actors")
                .select("actor_id")
                .eq("movie_id", movie["id"])
                .execute()
                .data
                or []
            )

            for link in links:
                res = (
                    supabase.table("actors")
                    .select("*")
                    .eq("id", link["actor_id"])
                    .single()
                    .execute()
                )
                if res.data:
                    movie["actors"].append(res.data)

        return {
            "status": "success",
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": (total + limit - 1) // limit,
            "has_more": offset + limit < total,
            "data": movies,
        }

    except ValueError as e:
        return JSONResponse(status_code=400, content={"error": str(e)})
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return JSONResponse(status_code=500, content={"error": str(e)})
    
@router.delete("/delete/{movie_id}")
def delete_movie(movie_id: int):
    try:
        movie = (
            supabase.table("movies")
            .select("*")
            .eq("id", movie_id)
            .single()
            .execute()
        )
        if not movie.data:
            return JSONResponse(status_code=404, content={"error": "Movie không tồn tại"})
        movie_data = movie.data

        poster_url = movie_data.get("poster_url")
        if poster_url:
            filename = poster_url.split("/")[-1]
            requests.delete(
                f"{BUNNY_STORAGE_UPLOAD_URL}/{filename}",
                headers={"AccessKey": BUNNY_STORAGE_API_KEY},
            )

        def extract_guid(url: str):
            if not url:
                return None
            parts = url.split("/")
            return parts[-1] if len(parts) > 2 else None

        trailer_guid = extract_guid(movie_data.get("trailer_url"))
        movie_guid = extract_guid(movie_data.get("movie_url"))
        if trailer_guid:
            requests.delete(
                f"{BUNNY_STREAM_API_URL}/{trailer_guid}",
                headers={"AccessKey": BUNNY_STREAM_API_KEY},
            )
        if movie_guid:
            requests.delete(
                f"{BUNNY_STREAM_API_URL}/{movie_guid}",
                headers={"AccessKey": BUNNY_STREAM_API_KEY},
            )

        supabase.table("movies").delete().eq("id", movie_id).execute()
        return {"status": "success", "message": "Movie đã xoá thành công!"}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

#==================User======================
@router.get("/home")
def get_movies_home(limit: int = Query(18, ge=1), page: int = Query(1, ge=1)):
    offset = (page - 1) * limit

    # Lấy data
    res = supabase.table("movies").select(
        "id, title, poster_url, movie_type, rating, views"
    ).order("created_at", desc=True).limit(limit).offset(offset).execute()

    # Đếm tổng để biết còn phim nữa không
    count_res = supabase.table("movies").select("id", count="exact").execute()
    total = count_res.count or 0

    return {
        "data": res.data or [],
        "total": total,
        "page": page,
        "limit": limit,
        "has_more": offset + limit < total  
    }

@router.get("/{movie_id}/episodes")
def get_episodes(movie_id: int):
    res = (
        supabase.table("episodes")
        .select("*")
        .eq("movie_id", movie_id)
        .order("episode_number")
        .execute()
    )
    return {"status": "success", "data": res.data}

@router.get("/search")
def search_movies(query: str = Query(..., min_length=1)):
    data = (
        supabase
        .table("movies")
        .select("id, title, poster_url")
        .ilike("title", f"%{query}%")
        .execute()
    )
    return data.data

@router.get("/{movie_id}")
def get_movie_detail(movie_id: int):
    movie_res = (
        supabase.table("movies")
        .select("*")
        .eq("id", movie_id)
        .single()
        .execute()
    )

    if not movie_res.data:
        return JSONResponse(status_code=404, content={"error": "Movie not found"})

    movie = movie_res.data

    if isinstance(movie.get("genres"), str):
        try:
            movie["genres"] = json.loads(movie["genres"])
        except Exception:
            movie["genres"] = [
                g.strip() for g in movie["genres"].split(",") if g.strip()
            ]
    elif movie.get("genres") is None:
        movie["genres"] = []

    # country
    if movie.get("country_id"):
        c = (
            supabase.table("countries")
            .select("id, name")
            .eq("id", movie["country_id"])
            .single()
            .execute()
        )
        movie["country"] = c.data
    else:
        movie["country"] = None

    # director
    if movie.get("director_id"):
        d = (
            supabase.table("directors")
            .select("*")
            .eq("id", movie["director_id"])
            .single()
            .execute()
        )
        movie["directors"] = [d.data] if d.data else []
    else:
        movie["directors"] = []

    # actors
    actor_links = (
        supabase.table("movies_actors")
        .select("actor_id")
        .eq("movie_id", movie_id)
        .execute()
        .data
    )

    actors = []
    for link in actor_links:
        a = (
            supabase.table("actors")
            .select("*")
            .eq("id", link["actor_id"])
            .single()
            .execute()
        )
        if a.data:
            actors.append(a.data)

    movie["actors"] = actors

    return {"status": "success", "data": movie}

 
