// A post deleted elsewhere vanishes from the Mural as soon as the live updates refresh it, so they check
// this list to tell whoever was editing it why their text disappeared.
const postsBeingEdited = new Set<string>();

export function markPostAsBeingEdited(postId: string) {
  postsBeingEdited.add(postId);
  return () => {
    postsBeingEdited.delete(postId);
  };
}

export function isPostBeingEdited(postId: string) {
  return postsBeingEdited.has(postId);
}
