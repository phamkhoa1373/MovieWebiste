from fastapi import APIRouter, HTTPException, Form, UploadFile, File
from fastapi.params import Query
from fastapi.responses import JSONResponse
import requests
from typing import Optional
from Supabase import supabase
from Bunny import (
    BUNNY_STORAGE_ZONE,
    BUNNY_STORAGE_UPLOAD_URL,
    BUNNY_STORAGE_PUBLIC_URL,
    BUNNY_STORAGE_API_KEY,
)

# Router for actors
router = APIRouter(prefix="/actors", tags=["actors"])

# Router for upload avatar
upload_router = APIRouter(tags=["upload"])

# Router for directors
director_router = APIRouter(prefix="/directors", tags=["directors"])

@router.get("")
def get_actors(
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1),
):
    try:
        query = supabase.table("actors").select("*")

        # Filter search
        if search and search.strip():
            query = query.ilike("name", f"%{search.strip()}%")

        # Lấy tổng để tính tổng trang
        total_res = supabase.table("actors").select("id").execute()
        total = len(total_res.data or [])

        # Phân trang
        start = (page - 1) * page_size
        end = start + page_size  # supabase.range(start, end) là inclusive
        data = query.range(start, end).execute()

        return {"data": data.data or [], "total": total}
    except Exception as e:
        print("Error fetching actors:", e)
        return JSONResponse(status_code=500, content={"error": str(e)})
    
@router.get("/{actor_id}/detail")
def get_actor_detail(actor_id: int):
    try:
        actor_res = (
            supabase.table("actors")
            .select("*")
            .eq("id", actor_id)
            .single()
            .execute()
        )

        if not actor_res.data:
            raise HTTPException(status_code=404, detail="Actor không tồn tại")

        # Lấy danh sách movie_id từ bảng movies_actors
        movie_links = (
            supabase.table("movies_actors")
            .select("movie_id")
            .eq("actor_id", actor_id)
            .execute()
            .data
        )

        # Lấy thông tin phim từ bảng movies
        movies = []
        for link in movie_links:
            movie_res = (
                supabase.table("movies")
                .select("id, title, poster_url, year, movie_type")
                .eq("id", link["movie_id"])
                .single()
                .execute()
            )
            if movie_res.data:
                movies.append(movie_res.data)

        return {
            "type": "actor",
            "person": actor_res.data,
            "movies": movies
        }

    except HTTPException as he:
        raise he
    except Exception as e:
        print("Actor detail error:", e)
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.post("")
def create_actor(
    name: str = Form(...),
    bio: str = Form(...),
    avatar_url: str = Form(...)
):
    try:
        data = {"name": name, "bio": bio, "avatar_url": avatar_url}
        res = supabase.table("actors").insert(data).execute()
        return {"status": "success", "data": res.data}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.delete("/{actor_id}")
def delete_actor(actor_id: int):
    try:
        # 1. Lấy actor từ Supabase
        data = supabase.table("actors").select("*").eq("id", actor_id).execute()
        if not hasattr(data, "data") or not data.data:
            raise HTTPException(status_code=404, detail="Actor không tồn tại")
        
        actor_list = data.data
        if isinstance(actor_list, dict):  # nếu Supabase trả dict
            actor_list = [actor_list]

        actor = actor_list[0]

        # 2. Xóa avatar trên Bunny Storage nếu có
        avatar_url = actor.get("avatar_url")
        if avatar_url:
            filename = avatar_url.split("/")[-1]
            try:
                res = requests.delete(
                    f"{BUNNY_STORAGE_UPLOAD_URL}/{filename}",
                    headers={"AccessKey": BUNNY_STORAGE_API_KEY},
                    timeout=10
                )
                if res.status_code not in (200, 204):
                    print("Warning: Không xóa được avatar trên Bunny Storage")
            except Exception as e:
                print("Warning: Lỗi khi xóa avatar:", e)

        # 3. Xóa actor trong Supabase
        try:
            supabase.table("actors").delete().eq("id", actor_id).execute()
        except Exception as e:
            print("Error deleting actor in Supabase:", e)
            return JSONResponse(
                status_code=500,
                content={"error": "Xóa actor thất bại trên Supabase"}
            )

        return {"status": "success", "message": "Actor đã được xóa"}

    except HTTPException as he:
        raise he
    except Exception as e:
        print("Unexpected error:", e)
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.get("/search")
def search_actors(query: str):
    try:
        data = supabase.table("actors").select("*").ilike("name", f"%{query}%").execute()
        return data.data
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.put("/{actor_id}")
def update_actor(
    actor_id: int,
    name: str = Form(...),
    bio: str = Form(...),
    avatar_url: Optional[str] = Form(None)
):
    try:
        # Lấy actor hiện tại
        res = supabase.table("actors").select("*").eq("id", actor_id).single().execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Actor không tồn tại")

        old_actor = res.data
        old_avatar_url = old_actor.get("avatar_url")

        # Nếu có avatar mới và khác avatar cũ → xoá avatar cũ
        if avatar_url and avatar_url != old_avatar_url:
            if old_avatar_url:
                filename = old_avatar_url.split("/")[-1]
                delete_res = requests.delete(
                    f"{BUNNY_STORAGE_UPLOAD_URL}/{filename}",
                    headers={"AccessKey": BUNNY_STORAGE_API_KEY}
                )
                if delete_res.status_code not in (200, 204):
                    raise HTTPException(status_code=500, detail="Không xoá được avatar cũ trên Bunny Storage")

        # Chuẩn bị data update
        update_data = {
            "name": name,
            "bio": bio,
        }
        if avatar_url:
            update_data["avatar_url"] = avatar_url

        # Update actor trong Supabase
        updated = supabase.table("actors").update(update_data).eq("id", actor_id).execute()

        return {"status": "success", "data": updated.data}

    except HTTPException as he:
        raise he
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

# ---------------- UPLOAD AVATAR ----------------
@upload_router.post("/upload-avatar")
async def upload_avatar(file: UploadFile = File(...)):

    try:
        # Đọc file
        file_bytes = await file.read()
        # URL public
        file_url = f"{BUNNY_STORAGE_PUBLIC_URL}/{file.filename}"
        # Upload lên Bunny Storage
        res = requests.put(
            f"{BUNNY_STORAGE_UPLOAD_URL}/{file.filename}",
            data=file_bytes,
            headers={"AccessKey": BUNNY_STORAGE_API_KEY}
        )
        if res.status_code not in (200, 201):
            return JSONResponse(
                status_code=500,
                content={"error": "Upload thất bại", "detail": res.text}
            )
        # Trả về URL
        return {"url": file_url}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

# ---------------- DIRECTORS ----------------
@director_router.get("")
def get_directors(
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1),
):
    try:
        query = supabase.table("directors").select("*")

        if search and search.strip():
            query = query.ilike("name", f"%{search.strip()}%")

        total_res = supabase.table("directors").select("id").execute()
        total = len(total_res.data or [])

        start = (page - 1) * page_size
        end = start + page_size
        data = query.range(start, end).execute()

        return {"data": data.data or [], "total": total}
    except Exception as e:
        print("Error fetching directors:", e)
        return JSONResponse(status_code=500, content={"error": str(e)})

@director_router.get("/{director_id}/detail")
def get_director_detail(director_id: int):
    try:
        director_res = (
            supabase.table("directors")
            .select("*")
            .eq("id", director_id)
            .single()
            .execute()
        )

        if not director_res.data:
            raise HTTPException(status_code=404, detail="Director không tồn tại")

        movies_res = (
            supabase.table("movies")
            .select("id, title, poster_url, year, movie_type")
            .eq("director_id", director_id)
            .execute()
        )

        movies = movies_res.data if movies_res.data else []

        return {
            "type": "director",
            "person": director_res.data,
            "movies": movies
        }

    except HTTPException as he:
        raise he
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@director_router.post("")
def create_director(
    name: str = Form(...),
    bio: str = Form(...),
    avatar_url: str = Form(...)
):
    try:
        data = {"name": name, "bio": bio, "avatar_url": avatar_url}
        res = supabase.table("directors").insert(data).execute()
        return {"status": "success", "data": res.data}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@director_router.delete("/{director_id}")
def delete_director(director_id: int):
    try:
        # 1. Lấy director từ Supabase
        data = supabase.table("directors").select("*").eq("id", director_id).execute()
        if not hasattr(data, "data") or not data.data:
            raise HTTPException(status_code=404, detail="Director không tồn tại")
        
        director_list = data.data
        if isinstance(director_list, dict):  # trường hợp Supabase trả về dict
            director_list = [director_list]

        director = director_list[0]

        # 2. Xóa avatar trên Bunny Storage nếu có
        avatar_url = director.get("avatar_url")
        if avatar_url:
            filename = avatar_url.split("/")[-1]  # lấy filename cuối

            try:
                res = requests.delete(
                    f"{BUNNY_STORAGE_UPLOAD_URL}/{filename}",
                    headers={"AccessKey": BUNNY_STORAGE_API_KEY},
                    timeout=10
                )
                if res.status_code not in (200, 204):
                    print("Warning: Không xóa được avatar trên Bunny Storage")
            except Exception as e:
                print("Warning: Lỗi khi xóa avatar:", e)

        # 3. Xóa director trong Supabase
        try:
            supabase.table("directors").delete().eq("id", director_id).execute()
        except Exception as e:
            print("Error deleting director in Supabase:", e)
            return JSONResponse(
                status_code=500,
                content={"error": "Xóa director thất bại trên Supabase"}
            )

        return {"status": "success", "message": "Director đã được xóa"}

    except HTTPException as he:
        raise he
    except Exception as e:
        print("Unexpected error:", e)
        return JSONResponse(status_code=500, content={"error": str(e)})

@director_router.get("/search")
def search_directors(query: str):
    try:
        data = supabase.table("directors").select("*").ilike("name", f"%{query}%").execute()
        return data.data
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
    
@director_router.put("/{director_id}")
def update_director(
    director_id: int,
    name: str = Form(...),
    bio: str = Form(...),
    avatar_url: Optional[str] = Form(None)
):
    try:
        # 1. Lấy director hiện tại
        res = supabase.table("directors").select("*").eq("id", director_id).single().execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Director không tồn tại")

        old_director = res.data
        old_avatar_url = old_director.get("avatar_url")

        # 2. Nếu có avatar mới và khác avatar cũ → xoá avatar cũ khỏi Bunny
        if avatar_url and avatar_url != old_avatar_url:
            if old_avatar_url:
                filename = old_avatar_url.split("/")[-1]
                delete_res = requests.delete(
                    f"{BUNNY_STORAGE_UPLOAD_URL}/{filename}",
                    headers={"AccessKey": BUNNY_STORAGE_API_KEY}
                )
                if delete_res.status_code not in (200, 204):
                    raise HTTPException(
                        status_code=500,
                        detail="Không xoá được avatar cũ trên Bunny Storage"
                    )

        # 3. Chuẩn bị dữ liệu update
        update_data = {
            "name": name,
            "bio": bio,
        }
        if avatar_url:
            update_data["avatar_url"] = avatar_url

        # 4. Update director trong Supabase
        updated = supabase.table("directors").update(update_data).eq("id", director_id).execute()

        return {"status": "success", "data": updated.data}

    except HTTPException as he:
        raise he
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
