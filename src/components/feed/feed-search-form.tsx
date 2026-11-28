"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { IconInput } from "@/components/icon-input";
import { MAXIMUM_FEED_SEARCH_LENGTH } from "@/lib/feed-search";

type FeedSearchFormProps = {
  searchQuery: string;
};

export function FeedSearchForm({ searchQuery }: FeedSearchFormProps) {
  return (
    <Form action="/" scroll={false} role="search">
      <IconInput
        icon={Search}
        type="search"
        name="q"
        defaultValue={searchQuery}
        maxLength={MAXIMUM_FEED_SEARCH_LENGTH}
        placeholder="Buscar no mural"
        aria-label="Buscar no mural"
      />
    </Form>
  );
}
