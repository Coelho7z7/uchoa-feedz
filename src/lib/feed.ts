import { POST_IMAGES_BUCKET } from "@/lib/post-images";
import type { PraiseValue } from "@/lib/praise";
import { createClient } from "@/lib/supabase/server";
import { REACTIONS, type ReactionKind, type ReactionSummary } from "@/lib/reactions";

const FEED_PAGE_SIZE = 30;

export type FeedAuthor = {
  id: string;
  full_name: string;
  job_title: string | null;
  avatar_url: string | null;
};

export type FeedComment = {
  id: string;
  body: string;
  createdAt: string;
  author: FeedAuthor;
};

export type FeedPraise = {
  recipient: FeedAuthor;
  value: PraiseValue;
};

export type PostKind = "post" | "praise" | "announcement";

export type FeedPost = {
  id: string;
  kind: PostKind;
  isPinned: boolean;
  imageUrl: string | null;
  body: string;
  createdAt: string;
  author: FeedAuthor;
  isMine: boolean;
  praise: FeedPraise | null;
  reactions: ReactionSummary;
  comments: FeedComment[];
};

type PostRow = {
  id: string;
  kind: PostKind;
  is_pinned: boolean;
  image_path: string | null;
  body: string;
  created_at: string;
  author: FeedAuthor;
  praise_value: PraiseValue | null;
  praised_user: FeedAuthor | null;
  post_reactions: { user_id: string; kind: ReactionKind }[];
  comments: { id: string; body: string; created_at: string; author: FeedAuthor }[];
};

export const AUTHOR_COLUMNS = "id, full_name, job_title, avatar_url";

export type FeedFilters = {
  kind?: PostKind;
  praiseValue?: PraiseValue;
  praisedUserId?: string;
};

export async function getFeedPosts(currentUserId: string, filters: FeedFilters = {}): Promise<FeedPost[]> {
  const supabase = await createClient();
  let postsQuery = supabase.from("posts").select(
    `id, kind, is_pinned, image_path, body, created_at, praise_value,
    author:profiles!author_id (${AUTHOR_COLUMNS}),
    praised_user:profiles!praised_user_id (${AUTHOR_COLUMNS}),
    post_reactions (user_id, kind),
    comments (id, body, created_at, author:profiles!author_id (${AUTHOR_COLUMNS}))`,
  );

  if (filters.kind) {
    postsQuery = postsQuery.eq("kind", filters.kind);
  }

  if (filters.praiseValue) {
    postsQuery = postsQuery.eq("praise_value", filters.praiseValue);
  }

  if (filters.praisedUserId) {
    postsQuery = postsQuery.eq("praised_user_id", filters.praisedUserId);
  }

  const { data: postRows, error } = await postsQuery
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "comments", ascending: true })
    .limit(FEED_PAGE_SIZE)
    .overrideTypes<PostRow[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load feed posts: ${error.message}`);
  }

  const imageUrlsByPath = await createImageUrls(postRows.flatMap((postRow) => postRow.image_path ?? []));

  return postRows.map((postRow) => ({
    id: postRow.id,
    kind: postRow.kind,
    isPinned: postRow.is_pinned,
    imageUrl: postRow.image_path ? (imageUrlsByPath.get(postRow.image_path) ?? null) : null,
    body: postRow.body,
    createdAt: postRow.created_at,
    author: postRow.author,
    isMine: postRow.author.id === currentUserId,
    praise:
      postRow.praised_user && postRow.praise_value
        ? { recipient: postRow.praised_user, value: postRow.praise_value }
        : null,
    reactions: summarizeReactions(postRow.post_reactions, currentUserId),
    comments: postRow.comments.map((commentRow) => ({
      id: commentRow.id,
      body: commentRow.body,
      createdAt: commentRow.created_at,
      author: commentRow.author,
    })),
  }));
}

const IMAGE_URL_LIFETIME_IN_SECONDS = 60 * 60;

async function createImageUrls(imagePaths: string[]): Promise<Map<string, string>> {
  if (imagePaths.length === 0) {
    return new Map();
  }

  const supabase = await createClient();
  const { data: signedImages, error } = await supabase.storage
    .from(POST_IMAGES_BUCKET)
    .createSignedUrls(imagePaths, IMAGE_URL_LIFETIME_IN_SECONDS);

  if (error) {
    throw new Error(`Failed to sign post image URLs: ${error.message}`);
  }

  return new Map(
    signedImages.flatMap((signedImage) =>
      signedImage.path && signedImage.signedUrl ? [[signedImage.path, signedImage.signedUrl] as const] : [],
    ),
  );
}

export async function getColleagues(currentUserId: string): Promise<FeedAuthor[]> {
  const supabase = await createClient();
  const { data: colleagues, error } = await supabase
    .from("profiles")
    .select(AUTHOR_COLUMNS)
    .neq("id", currentUserId)
    .order("full_name")
    .overrideTypes<FeedAuthor[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load colleagues: ${error.message}`);
  }

  return colleagues;
}

function summarizeReactions(reactionRows: PostRow["post_reactions"], currentUserId: string): ReactionSummary {
  const summary = Object.fromEntries(
    REACTIONS.map(({ kind }) => [kind, { count: 0, reactedByMe: false }]),
  ) as ReactionSummary;

  for (const reactionRow of reactionRows) {
    summary[reactionRow.kind].count += 1;
    if (reactionRow.user_id === currentUserId) {
      summary[reactionRow.kind].reactedByMe = true;
    }
  }

  return summary;
}
