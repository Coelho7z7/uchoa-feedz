import { cache } from "react";
import type { Department } from "@/lib/departments";
import type { MentionablePerson } from "@/lib/mentions";
import { POST_IMAGES_BUCKET } from "@/lib/post-images";
import type { PraiseValue } from "@/lib/praise";
import { createClient } from "@/lib/supabase/server";
import { REACTIONS, type ReactionKind, type ReactionSummary } from "@/lib/reactions";

export const FEED_PAGE_SIZE = 15;
const MAXIMUM_FEED_SIZE = 300;
// Posts and comments this fresh arrived while the page was open, so they animate in.
const RECENT_ITEM_WINDOW_IN_MILLISECONDS = 15_000;

export type FeedAuthor = {
  id: string;
  full_name: string;
  job_title: string | null;
  department: Department | null;
  avatar_url: string | null;
};

export type FeedComment = {
  id: string;
  body: string;
  createdAt: string;
  editedAt: string | null;
  isRecent: boolean;
  isMine: boolean;
  author: FeedAuthor;
  mentionedPeople: MentionablePerson[];
};

export type FeedPraise =
  | { value: PraiseValue; recipient: FeedAuthor; department: null }
  | { value: PraiseValue; recipient: null; department: Department };

export type PostKind = "post" | "praise" | "announcement" | "poll";

export type FeedPollOption = {
  id: string;
  label: string;
  voteCount: number;
};

export type FeedPoll = {
  options: FeedPollOption[];
  voteCount: number;
  myOptionId: string | null;
};

// Only HR can see everyone's confirmations, so for anyone else confirmedCount only ever counts their own.
export type FeedReadConfirmation = {
  isConfirmedByMe: boolean;
  confirmedCount: number;
};

export type FeedPost = {
  id: string;
  kind: PostKind;
  isPinned: boolean;
  imageUrl: string | null;
  body: string;
  createdAt: string;
  editedAt: string | null;
  isRecent: boolean;
  author: FeedAuthor;
  isMine: boolean;
  mentionedPeople: MentionablePerson[];
  praise: FeedPraise | null;
  poll: FeedPoll | null;
  readConfirmation: FeedReadConfirmation | null;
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
  edited_at: string | null;
  mentioned_user_ids: string[];
  author: FeedAuthor;
  praise_value: PraiseValue | null;
  praised_user: FeedAuthor | null;
  praised_department: Department | null;
  post_reactions: { user_id: string; kind: ReactionKind; reactor: { full_name: string } }[];
  announcement_reads: { user_id: string }[];
  poll_options: { id: string; position: number; label: string }[];
  // Votes are private, so this only ever holds the viewer's own vote.
  poll_votes: { option_id: string }[];
  comments: {
    id: string;
    body: string;
    created_at: string;
    edited_at: string | null;
    mentioned_user_ids: string[];
    author: FeedAuthor;
  }[];
};

export const AUTHOR_COLUMNS = "id, full_name, job_title, department, avatar_url";

export type FeedFilters = {
  limit?: number;
  postId?: string;
  kind?: PostKind;
  praisedUserIds?: string[];
  praisedTeam?: { department: Department; memberIds: string[] };
  authorIds?: string[];
  search?: string;
};

// A team is praised both as a whole department and through each of its members.
export function buildTeamPraiseFilter(department: Department, memberIds: string[]) {
  const memberFilter = memberIds.length > 0 ? `,praised_user_id.in.(${memberIds.join(",")})` : "";
  return `praised_department.eq.${department}${memberFilter}`;
}

// "Carregar mais" grows the feed a whole page at a time through the URL, up to a size that keeps the page light.
export function parseFeedSize(requestedSize: string | string[] | undefined) {
  const size = Number(requestedSize);
  if (!Number.isInteger(size) || size <= FEED_PAGE_SIZE) {
    return FEED_PAGE_SIZE;
  }
  return Math.min(Math.ceil(size / FEED_PAGE_SIZE) * FEED_PAGE_SIZE, MAXIMUM_FEED_SIZE);
}

// PostgREST turns "*" into a wildcard in ilike with no way to escape it, so the search is a regular expression
// with every special character escaped, and "conc*laje" or "50%" match only that literal text.
export function escapeRegexPattern(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// One post past the page is fetched only to know whether "Carregar mais" would bring anything, and is never shown.
export function splitFeedPage<Post>(fetchedPosts: Post[], feedSize: number) {
  return {
    posts: fetchedPosts.slice(0, feedSize),
    canLoadMore: fetchedPosts.length > feedSize && feedSize < MAXIMUM_FEED_SIZE,
  };
}

export async function getFeedPage(currentUserId: string, feedSize: number, filters: Omit<FeedFilters, "limit"> = {}) {
  return splitFeedPage(await getFeedPosts(currentUserId, { ...filters, limit: feedSize + 1 }), feedSize);
}

export async function getFeedPosts(currentUserId: string, filters: FeedFilters = {}): Promise<FeedPost[]> {
  const supabase = await createClient();
  let postsQuery = supabase.from("posts").select(
    `id, kind, is_pinned, image_path, body, created_at, edited_at, mentioned_user_ids, praise_value, praised_department,
    author:profiles!author_id (${AUTHOR_COLUMNS}),
    praised_user:profiles!praised_user_id (${AUTHOR_COLUMNS}),
    post_reactions (user_id, kind, reactor:profiles!user_id (full_name)),
    announcement_reads (user_id),
    poll_options!poll_options_post_id_fkey (id, position, label),
    poll_votes!poll_votes_post_id_fkey (option_id),
    comments (id, body, created_at, edited_at, mentioned_user_ids, author:profiles!author_id (${AUTHOR_COLUMNS}))`,
  );

  if (filters.postId) {
    postsQuery = postsQuery.eq("id", filters.postId);
  }

  if (filters.kind) {
    postsQuery = postsQuery.eq("kind", filters.kind);
  }

  if (filters.praisedUserIds) {
    postsQuery = postsQuery.in("praised_user_id", filters.praisedUserIds);
  }

  if (filters.praisedTeam) {
    postsQuery = postsQuery.or(buildTeamPraiseFilter(filters.praisedTeam.department, filters.praisedTeam.memberIds));
  }

  if (filters.authorIds) {
    postsQuery = postsQuery.in("author_id", filters.authorIds);
  }

  if (filters.search) {
    postsQuery = postsQuery.filter("body", "imatch", escapeRegexPattern(filters.search));
  }

  const [{ data: postRows, error }, people] = await Promise.all([
    postsQuery
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .order("created_at", { referencedTable: "comments", ascending: true })
      .limit(filters.limit ?? FEED_PAGE_SIZE)
      .overrideTypes<PostRow[], { merge: false }>(),
    getPeople(),
  ]);

  if (error) {
    throw new Error(`Failed to load feed posts: ${error.message}`);
  }

  const [imageUrlsByPath, voteCountsByOptionId] = await Promise.all([
    createImageUrls(postRows.flatMap((postRow) => postRow.image_path ?? [])),
    getPollVoteCounts(postRows.flatMap((postRow) => (postRow.kind === "poll" ? postRow.id : []))),
  ]);
  const mentionedPeopleById = new Map(people.map(({ id, full_name }) => [id, { id, full_name }]));
  const toMentionedPeople = (mentionedUserIds: string[]) =>
    mentionedUserIds.flatMap((mentionedUserId) => mentionedPeopleById.get(mentionedUserId) ?? []);
  const recentSince = Date.now() - RECENT_ITEM_WINDOW_IN_MILLISECONDS;

  return postRows.map((postRow) => ({
    id: postRow.id,
    kind: postRow.kind,
    isPinned: postRow.is_pinned,
    imageUrl: postRow.image_path ? (imageUrlsByPath.get(postRow.image_path) ?? null) : null,
    body: postRow.body,
    createdAt: postRow.created_at,
    editedAt: postRow.edited_at,
    isRecent: Date.parse(postRow.created_at) > recentSince,
    author: postRow.author,
    isMine: postRow.author.id === currentUserId,
    mentionedPeople: toMentionedPeople(postRow.mentioned_user_ids),
    praise: toFeedPraise(postRow),
    poll: postRow.kind === "poll" ? summarizePoll(postRow, voteCountsByOptionId) : null,
    readConfirmation:
      postRow.kind === "announcement"
        ? {
            isConfirmedByMe: postRow.announcement_reads.some((readRow) => readRow.user_id === currentUserId),
            confirmedCount: postRow.announcement_reads.length,
          }
        : null,
    reactions: summarizeReactions(postRow.post_reactions, currentUserId),
    comments: postRow.comments.map((commentRow) => ({
      id: commentRow.id,
      body: commentRow.body,
      createdAt: commentRow.created_at,
      editedAt: commentRow.edited_at,
      isRecent: Date.parse(commentRow.created_at) > recentSince,
      isMine: commentRow.author.id === currentUserId,
      author: commentRow.author,
      mentionedPeople: toMentionedPeople(commentRow.mentioned_user_ids),
    })),
  }));
}

function toFeedPraise({ praise_value: value, praised_user: recipient, praised_department: department }: PostRow): FeedPraise | null {
  if (!value) {
    return null;
  }

  if (recipient) {
    return { value, recipient, department: null };
  }

  return department ? { value, recipient: null, department } : null;
}

function summarizePoll(
  { poll_options: optionRows, poll_votes: myVoteRows }: PostRow,
  voteCountsByOptionId: Map<string, number>,
): FeedPoll {
  const options = [...optionRows]
    .sort((first, second) => first.position - second.position)
    .map((optionRow) => ({
      id: optionRow.id,
      label: optionRow.label,
      voteCount: voteCountsByOptionId.get(optionRow.id) ?? 0,
    }));

  return {
    options,
    voteCount: options.reduce((total, option) => total + option.voteCount, 0),
    myOptionId: myVoteRows[0]?.option_id ?? null,
  };
}

async function getPollVoteCounts(pollPostIds: string[]): Promise<Map<string, number>> {
  if (pollPostIds.length === 0) {
    return new Map();
  }

  const supabase = await createClient();
  const { data: resultRows, error } = await supabase.rpc("get_poll_results", { target_post_ids: pollPostIds });

  if (error) {
    throw new Error(`Failed to load poll results: ${error.message}`);
  }

  return new Map(resultRows.map((resultRow) => [resultRow.option_id, resultRow.vote_count]));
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

// The composer, the side column and the feed's mentions all need everyone, so a page loads them only once.
export const getPeople = cache(async (): Promise<FeedAuthor[]> => {
  const supabase = await createClient();
  const { data: people, error } = await supabase
    .from("profiles")
    .select(AUTHOR_COLUMNS)
    .is("deactivated_at", null)
    .order("full_name")
    .overrideTypes<FeedAuthor[], { merge: false }>();

  if (error) {
    throw new Error(`Failed to load people: ${error.message}`);
  }

  return people;
});

export async function getColleagues(currentUserId: string): Promise<FeedAuthor[]> {
  return (await getPeople()).filter((person) => person.id !== currentUserId);
}

function summarizeReactions(reactionRows: PostRow["post_reactions"], currentUserId: string): ReactionSummary {
  const summary = Object.fromEntries(
    REACTIONS.map(({ kind }) => [kind, { count: 0, reactedByMe: false, otherReactorNames: [] as string[] }]),
  ) as ReactionSummary;

  for (const reactionRow of reactionRows) {
    summary[reactionRow.kind].count += 1;
    if (reactionRow.user_id === currentUserId) {
      summary[reactionRow.kind].reactedByMe = true;
    } else {
      summary[reactionRow.kind].otherReactorNames.push(reactionRow.reactor.full_name);
    }
  }

  return summary;
}
