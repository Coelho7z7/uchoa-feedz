"use client";

import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAXIMUM_POLL_OPTION_LENGTH, MAXIMUM_POLL_OPTIONS, MINIMUM_POLL_OPTIONS } from "@/lib/polls";

type PollOptionsEditorProps = {
  options: string[];
  onOptionsChange: (options: string[]) => void;
};

export function PollOptionsEditor({ options, onOptionsChange }: PollOptionsEditorProps) {
  function updateOption(changedIndex: number, label: string) {
    onOptionsChange(options.map((option, optionIndex) => (optionIndex === changedIndex ? label : option)));
  }

  function removeOption(removedIndex: number) {
    onOptionsChange(options.filter((_, optionIndex) => optionIndex !== removedIndex));
  }

  return (
    <fieldset className="space-y-2 animate-in fade-in-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:slide-in-from-top-1">
      <legend className="mb-2 text-sm font-medium">Opções</legend>
      {options.map((option, optionIndex) => (
        <div key={optionIndex} className="flex items-center gap-2">
          <Input
            value={option}
            onChange={(event) => updateOption(optionIndex, event.target.value)}
            maxLength={MAXIMUM_POLL_OPTION_LENGTH}
            placeholder={`Opção ${optionIndex + 1}`}
            aria-label={`Opção ${optionIndex + 1}`}
            className="h-10 pointer-coarse:h-11"
          />
          {options.length > MINIMUM_POLL_OPTIONS && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeOption(optionIndex)}
              aria-label={`Remover opção ${optionIndex + 1}`}
              className="size-10 shrink-0 text-muted-foreground"
            >
              <X />
            </Button>
          )}
        </div>
      ))}
      {options.length < MAXIMUM_POLL_OPTIONS && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => onOptionsChange([...options, ""])}
          className="h-9 px-3 text-primary hover:text-primary"
        >
          <Plus />
          Adicionar opção
        </Button>
      )}
    </fieldset>
  );
}
