import { useState } from "react";
import axios from "axios";
import { supabase } from "../../api/supabase";
import { useNavigate } from "react-router-dom";
import { useTrackInteraction } from "../../hooks/useTrackInteraction";

interface Props {
  movieId: number;
  parentId?: string | null;
  onSuccess: () => Promise<void>;
}

const CommentForm = ({ movieId, parentId = null, onSuccess }: Props) => {
  const [content, setContent] = useState("");
  const navigate = useNavigate();
  const { commentMovie: trackComment } = useTrackInteraction();

  const submit = async () => {
    if (!content.trim()) return;

    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      navigate("/login");
      return;
    }

    await axios.post(
      `http://localhost:8000/movies/${movieId}/comments`,
      { content, parent_id: parentId },
      {
        headers: {
          Authorization: `Bearer ${session.session.access_token}`,
        },
      }
    );

    await onSuccess(); //  CHỜ reload xong
    setContent("");
    // Track comment
    await trackComment(movieId);
  };

  return (
    <div className="mt-2">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="w-full bg-zinc-800 rounded p-2 text-sm"
        placeholder="Write a comment..."
      />
      <button
        onClick={submit}
        className="mt-2 bg-red-600 px-4 py-1 rounded text-sm"
      >
        Send
      </button>
    </div>
  );
};

export default CommentForm;
