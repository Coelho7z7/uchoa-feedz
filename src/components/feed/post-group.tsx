import type { ReactNode } from "react";

type PostGroupProps = {
  children: ReactNode;
};

// Outside the Mural timeline, posts sit together in one bordered box instead of running edge to edge.
export function PostGroup({ children }: PostGroupProps) {
  return (
    <div className="rounded-2xl border bg-background *:first:rounded-t-2xl *:last:rounded-b-2xl *:last:border-b-0">
      {children}
    </div>
  );
}
