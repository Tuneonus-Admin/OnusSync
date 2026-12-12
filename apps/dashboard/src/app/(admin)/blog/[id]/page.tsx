"use client";

import { useParams } from "next/navigation";
import BlogEditor from "@/features/blog/BlogEditor";

export default function EditPostPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return <p className="error-box">Invalid post.</p>;
  return <BlogEditor id={id} />;
}
