"use client";

import { createContext, use, useState, type ComponentProps } from "react";

type PostEditing = {
  isEditing: boolean;
  setIsEditing: (isEditing: boolean) => void;
};

const PostEditingContext = createContext<PostEditing | null>(null);

// The post menu starts editing and the post body shows the editor, so the whole post shares this state.
export function EditablePostArticle(articleProps: ComponentProps<"article">) {
  const [isEditing, setIsEditing] = useState(false);
  return (
    <PostEditingContext value={{ isEditing, setIsEditing }}>
      <article {...articleProps} />
    </PostEditingContext>
  );
}

export function usePostEditing() {
  const postEditing = use(PostEditingContext);
  if (!postEditing) {
    throw new Error("usePostEditing must be used inside an EditablePostArticle");
  }
  return postEditing;
}
