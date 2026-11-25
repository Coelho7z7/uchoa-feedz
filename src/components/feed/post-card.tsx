import { PostFooter } from "@/components/feed/post-footer";
import { PostMenu } from "@/components/feed/post-menu";
import { PraiseBanner } from "@/components/feed/praise-banner";
import { RelativeTime } from "@/components/relative-time";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedPost } from "@/lib/feed";

type PostCardProps = {
  post: FeedPost;
};

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="space-y-4 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-black/5 sm:p-5">
      <header className="flex items-start gap-3">
        <UserAvatar fullName={post.author.full_name} avatarUrl={post.author.avatar_url} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{post.author.full_name}</p>
          <p className="truncate text-sm text-muted-foreground">
            {post.author.job_title && <span>{post.author.job_title} · </span>}
            <RelativeTime isoDate={post.createdAt} />
          </p>
        </div>
        {post.isMine && <PostMenu postId={post.id} />}
      </header>

      {post.praise && <PraiseBanner praise={post.praise} />}

      <p className="text-[0.95rem] leading-relaxed break-words whitespace-pre-wrap">{post.body}</p>

      <PostFooter postId={post.id} reactions={post.reactions} comments={post.comments} />
    </article>
  );
}
