from fastapi import APIRouter, Request, HTTPException
from Supabase import supabase

router = APIRouter(prefix="/auth", tags=["Auth"])

def get_user_from_request(request: Request):
    auth = request.headers.get("Authorization")
    if not auth:
        raise HTTPException(status_code=401, detail="Missing token")

    token = auth.replace("Bearer ", "")

    user_res = supabase.auth.get_user(token)
    if not user_res or not user_res.user:
        raise HTTPException(status_code=401, detail="Invalid token")

    return user_res.user

def require_admin(request: Request):
    user = get_user_from_request(request)

    role_res = (
        supabase
        .from_("users")
        .select("role")
        .eq("id", user.id)
        .single()
        .execute()
    )

    if not role_res.data or role_res.data["role"] != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin permission required"
        )

    return user

@router.get("/me")
def me(request: Request):
    user = get_user_from_request(request)

    role_res = (
        supabase
        .from_("users")
        .select("role, username, avatar_url")
        .eq("id", user.id)
        .single()
        .execute()
    )

    return {
        "id": user.id,
        "email": user.email,
        "role": role_res.data["role"] if role_res.data else "user",
        "username": role_res.data.get("username") if role_res.data else None,
        "avatar_url": role_res.data.get("avatar_url") if role_res.data else None,
    }


@router.get("/admin-only")
def admin_only(request: Request):
    user = get_user_from_request(request)

    role_res = (
        supabase
        .from_("users")
        .select("role")
        .eq("id", user.id)
        .single()
        .execute()
    )

    if not role_res.data or role_res.data["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")

    return {"message": "Welcome admin"}
