import { useEffect, useState } from "react";
import axios from "axios";
import { supabase } from "../../api/supabase";
import type { CommentItem } from "../../types";
import CommentForm from "./CommentForm";

interface Props {
  comment: CommentItem;
  movieId: number;
  reload: () => void;
}

const CommentItemView = ({ comment, movieId, reload }: Props) => {
  const [replying, setReplying] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const DEFAULT_AVATAR = "https://movieweb137.b-cdn.net/default-avatar.jpg";

  //  lấy user hiện tại
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUserId(data.user?.id ?? null);
    });
  }, []);

  const isOwner = currentUserId === comment.user.id;

  const getAccessToken = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token || null;
  };

  // 🗑️ XOÁ COMMENT
  const handleDelete = async () => {
    if (!confirm("Are you sure deleting this comment?")) return;

    const token = await getAccessToken();
    if (!token) return;

    await axios.delete(`http://localhost:8000/movies/comments/${comment.id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    reload();
  };

  // ✏️ LƯU CHỈNH SỬA
  const handleUpdate = async () => {
    if (!editContent.trim()) {
      alert("Nội dung không được rỗng");
      return;
    }

    const token = await getAccessToken();
    if (!token) return;

    await axios.put(
      `http://localhost:8000/movies/comments/${comment.id}`,
      { content: editContent },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setIsEditing(false);
    reload();
  };

  return (
    <div className="mt-4">
      <div className="flex gap-3">
        <img
          src={comment.user.avatar_url || DEFAULT_AVATAR}
          alt="avatar"
          className="w-10 h-10 rounded-full object-cover"
        />

        <div className="flex-1">
          {/* HEADER */}
          <div className="flex items-center justify-between">
            <p className="font-semibold">{comment.user.username}</p>

            {isOwner && !isEditing && (
              <div className="flex gap-2 text-sm text-gray-400">
                <button
                  onClick={() => setIsEditing(true)}
                  className="hover:text-yellow-400"
                  title="Edit"
                >
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="hover:text-red-400"
                  title="Delete"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          {/* CONTENT */}
          {!isEditing ? (
            <p className="text-gray-300">{comment.content}</p>
          ) : (
            <div className="mt-2">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 text-white"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleUpdate}
                  className="bg-green-600 px-3 py-1 rounded text-sm"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditContent(comment.content);
                  }}
                  className="bg-zinc-700 px-3 py-1 rounded text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* ACTION */}
          {!isEditing && (
            <button
              onClick={() => setReplying(!replying)}
              className="text-sm text-gray-400 mt-1"
            >
              Reply
            </button>
          )}
        </div>
      </div>

      {/* REPLY FORM */}
      {replying && (
        <CommentForm
          movieId={movieId}
          parentId={comment.id}
          onSuccess={async () => {
            setReplying(false);
            await reload();
          }}
        />
      )}

      {/* REPLIES */}
      <div className="ml-12">
        {comment.replies.map((r) => (
          <CommentItemView
            key={r.id}
            comment={r}
            movieId={movieId}
            reload={reload}
          />
        ))}
      </div>
    </div>
  );
};

export default CommentItemView;
