"use client";

import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/user-avatar";
import type { MentionablePerson } from "@/lib/mentions";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const MAXIMUM_SUGGESTIONS = 5;
// "@" at the start of a word, followed by what was typed so far, which may already include spaces ("@Ana Pa").
const MENTION_QUERY_PATTERN = /(?:^|\s)@([^@\n]{0,40})$/u;

type MentionCandidate = MentionablePerson & {
  job_title: string | null;
  avatar_url: string | null;
};

type MentionQuery = {
  start: number;
  text: string;
};

let mentionCandidatesRequest: Promise<MentionCandidate[]> | null = null;

function loadMentionCandidates() {
  mentionCandidatesRequest ??= fetchMentionCandidates().catch((error: unknown) => {
    mentionCandidatesRequest = null;
    throw error;
  });
  return mentionCandidatesRequest;
}

async function fetchMentionCandidates() {
  const supabase = createClient();
  const { data: claimsResult } = await supabase.auth.getClaims();
  const viewerId = claimsResult?.claims.sub;
  let candidatesQuery = supabase.from("profiles").select("id, full_name, job_title, avatar_url").order("full_name");
  if (viewerId) {
    candidatesQuery = candidatesQuery.neq("id", viewerId);
  }

  const { data: candidates, error } = await candidatesQuery.overrideTypes<MentionCandidate[], { merge: false }>();
  if (error) {
    throw new Error(`Failed to load the people who can be mentioned: ${error.message}`);
  }

  return candidates;
}

function findMentionQuery(text: string, caretPosition: number): MentionQuery | null {
  const match = MENTION_QUERY_PATTERN.exec(text.slice(0, caretPosition));
  if (!match) {
    return null;
  }

  return { start: caretPosition - match[1].length - 1, text: match[1] };
}

function normalizeForSearch(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt-BR");
}

function matchesQuery(candidate: MentionCandidate, queryText: string) {
  return ` ${normalizeForSearch(candidate.full_name)}`.includes(` ${normalizeForSearch(queryText)}`);
}

type MentionTextareaProps = Omit<ComponentProps<typeof Textarea>, "value" | "onChange"> & {
  value: string;
  onValueChange: (value: string) => void;
  areMentionsEnabled?: boolean;
  containerClassName?: string;
};

export function MentionTextarea({
  value,
  onValueChange,
  areMentionsEnabled = true,
  containerClassName,
  onKeyDown,
  ...textareaProps
}: MentionTextareaProps) {
  const suggestionListId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pendingCaretPositionRef = useRef<number | null>(null);
  const [candidates, setCandidates] = useState<MentionCandidate[]>([]);
  const [caretPosition, setCaretPosition] = useState(0);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  // Escape or picking someone closes the suggestions for that exact query; typing more reopens them.
  const [dismissedQueryKey, setDismissedQueryKey] = useState<string | null>(null);

  const mentionQuery = areMentionsEnabled ? findMentionQuery(value, caretPosition) : null;
  const mentionQueryKey = mentionQuery && `${mentionQuery.start}:${mentionQuery.text}`;
  const suggestions =
    mentionQuery && mentionQueryKey !== dismissedQueryKey
      ? candidates.filter((candidate) => matchesQuery(candidate, mentionQuery.text)).slice(0, MAXIMUM_SUGGESTIONS)
      : [];
  const isOpen = suggestions.length > 0;
  const activeIndex = Math.min(highlightedIndex, suggestions.length - 1);

  useLayoutEffect(() => {
    const pendingCaretPosition = pendingCaretPositionRef.current;
    if (pendingCaretPosition === null) {
      return;
    }
    pendingCaretPositionRef.current = null;
    textareaRef.current?.setSelectionRange(pendingCaretPosition, pendingCaretPosition);
  }, [value]);

  function updateCaretPosition(textarea: HTMLTextAreaElement) {
    setCaretPosition(textarea.selectionStart);
    if (areMentionsEnabled && candidates.length === 0 && findMentionQuery(textarea.value, textarea.selectionStart)) {
      loadMentionCandidates().then(setCandidates, (error: unknown) => console.error(error));
    }
  }

  function selectCandidate(candidate: MentionCandidate) {
    if (!mentionQuery) {
      return;
    }

    const mentionText = `@${candidate.full_name} `;
    const queryEnd = mentionQuery.start + 1 + mentionQuery.text.length;
    const nextCaretPosition = mentionQuery.start + mentionText.length;
    pendingCaretPositionRef.current = nextCaretPosition;
    setCaretPosition(nextCaretPosition);
    setDismissedQueryKey(`${mentionQuery.start}:${candidate.full_name} `);
    onValueChange(value.slice(0, mentionQuery.start) + mentionText + value.slice(queryEnd));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!isOpen) {
      onKeyDown?.(event);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setHighlightedIndex((activeIndex + step + suggestions.length) % suggestions.length);
      return;
    }

    if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      selectCandidate(suggestions[activeIndex]);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setDismissedQueryKey(mentionQueryKey);
      return;
    }

    onKeyDown?.(event);
  }

  return (
    <div className={cn("relative", containerClassName)}>
      <Textarea
        {...textareaProps}
        ref={textareaRef}
        value={value}
        onChange={(event) => {
          onValueChange(event.target.value);
          setHighlightedIndex(0);
          updateCaretPosition(event.target);
        }}
        onSelect={(event) => updateCaretPosition(event.currentTarget)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls={isOpen ? suggestionListId : undefined}
        aria-activedescendant={isOpen ? `${suggestionListId}-${activeIndex}` : undefined}
      />
      {isOpen && (
        <ul
          id={suggestionListId}
          role="listbox"
          aria-label="Pessoas para mencionar"
          className="absolute top-full left-0 z-50 mt-1 w-full max-w-xs rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 animate-in fade-in-0 zoom-in-95 duration-100"
        >
          {suggestions.map((candidate, candidateIndex) => (
            <li
              key={candidate.id}
              id={`${suggestionListId}-${candidateIndex}`}
              role="option"
              aria-selected={candidateIndex === activeIndex}
              onMouseDown={(event) => {
                event.preventDefault();
                selectCandidate(candidate);
              }}
              onMouseEnter={() => setHighlightedIndex(candidateIndex)}
              className="flex cursor-default items-center gap-2.5 rounded-md px-1.5 py-1.5 text-sm select-none aria-selected:bg-accent aria-selected:text-accent-foreground"
            >
              <UserAvatar fullName={candidate.full_name} avatarUrl={candidate.avatar_url} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{candidate.full_name}</span>
                {candidate.job_title && (
                  <span className="block truncate text-xs text-muted-foreground">{candidate.job_title}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
