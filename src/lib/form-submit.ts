import { startTransition, type FormEvent } from "react";

// A <form action> clears every field once the action ends, even when it returns an error,
// so forms that can fail submit this way to keep what the person typed.
export function submitKeepingFields(formAction: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };
}
