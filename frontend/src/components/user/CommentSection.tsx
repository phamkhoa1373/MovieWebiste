import { useEffect, useState } from "react";
import axios from "axios";
import type { CommentItem } from "../../types";
import CommentForm from "./CommentForm";
import CommentItemView from "./CommentItem";

interface Props {
  movieId: number;
}

const CommentSection = ({ movieId }: Props) => {
  const [comments, setComments] = useState<CommentItem[]>([]);

  // ✅ chỉ dùng khi submit / reply
  const reloadComments = async () => {
    const res = await axios.get(
      `http://localhost:8000/movies/${movieId}/comments`
    );
    setComments(res.data.data);
  };

  // ✅ fetch ban đầu (React-approved)
  useEffect(() => {
    let ignore = false;

    const fetchComments = async () => {
      const res = await axios.get(
        `http://localhost:8000/movies/${movieId}/comments`
      );
      if (!ignore) {
        setComments(res.data.data);
      }
    };

    fetchComments();

    return () => {
      ignore = true;
    };
  }, [movieId]);

  return (
    <div className="mt-6">
      <CommentForm movieId={movieId} onSuccess={reloadComments} />

      {comments.map((c) => (
        <CommentItemView
          key={c.id}
          comment={c}
          movieId={movieId}
          reload={reloadComments}
        />
      ))}
    </div>
  );
};

export default CommentSection;
