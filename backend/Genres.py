from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel
from Supabase import supabase
from Auth import require_admin

router = APIRouter(
    prefix="/admin/genres",
    tags=["Admin - Genres"]
)

class GenreCreate(BaseModel):
    name: str

class GenreUpdate(BaseModel):
    name: str

@router.get("")
def get_genres(request: Request):
    require_admin(request)
    res = supabase.from_("genres").select("*").order("id").execute()
    return res.data

@router.post("")
def create_genre(payload: GenreCreate, request: Request):
    require_admin(request)

    res = supabase.from_("genres").insert({
        "name": payload.name
    }).execute()

    if res.error:
        raise HTTPException(status_code=400, detail=res.error.message)

    return res.data[0]

@router.put("/{genre_id}")
def update_genre(genre_id: int, payload: GenreUpdate, request: Request):
    require_admin(request)

    res = (
        supabase
        .from_("genres")
        .update({"name": payload.name})
        .eq("id", genre_id)
        .execute()
    )

    if not res.data:
        raise HTTPException(status_code=404, detail="Genre not found")

    return res.data[0]

@router.delete("/{genre_id}")
def delete_genre(genre_id: int, request: Request):
    require_admin(request)

    res = (
        supabase
        .from_("genres")
        .delete()
        .eq("id", genre_id)
        .execute()
    )

    if not res.data:
        raise HTTPException(status_code=404, detail="Genre not found")

    return {"message": "Deleted successfully"}

