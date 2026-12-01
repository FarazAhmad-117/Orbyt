"use client";

import { TriangleAlert } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ConfirmOptions {
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  /** Red button and a warning icon, for things that cannot be undone. */
  destructive?: boolean;
}

interface PromptOptions {
  title: string;
  description?: ReactNode;
  label: string;
  placeholder?: string;
  /** Pre-filled text, for renaming. */
  defaultValue?: string;
  confirmLabel?: string;
}

type Request =
  ({ kind: "confirm" } & ConfirmOptions) | ({ kind: "prompt" } & PromptOptions);

interface Dialogs {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  prompt: (options: PromptOptions) => Promise<string | null>;
}

const DialogsContext = createContext<Dialogs | null>(null);

function useDialogs() {
  const ctx = useContext(DialogsContext);
  if (!ctx) throw new Error("DialogsProvider is missing");
  return ctx;
}

/** `await confirm({...})` is true when the person agreed. Replaces `window.confirm`. */
export const useConfirm = () => useDialogs().confirm;
/** `await prompt({...})` is the typed text, or null when cancelled. Replaces `window.prompt`. */
export const usePrompt = () => useDialogs().prompt;

/** One shared dialog that every page asks, so no page ever reaches for the browser's own pop-ups. */
export function DialogsProvider({ children }: { children: ReactNode }) {
  const [req, setReq] = useState<Request | null>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const resolver = useRef<((value: never) => void) | null>(null);

  const ask = useCallback(<T,>(request: Request) => {
    // A second request while one is open cancels the first, so no promise is left hanging.
    resolver.current?.(null as never);
    return new Promise<T>((resolve) => {
      resolver.current = resolve as (value: never) => void;
      setText(request.kind === "prompt" ? (request.defaultValue ?? "") : "");
      setReq(request);
      setOpen(true);
    });
  }, []);

  const dialogs = useMemo<Dialogs>(
    () => ({
      confirm: (o) =>
        ask<boolean | null>({ kind: "confirm", ...o }).then((v) => v === true),
      prompt: (o) => ask<string | null>({ kind: "prompt", ...o }),
    }),
    [ask],
  );

  function finish(value: boolean | string | null) {
    const resolve = resolver.current;
    resolver.current = null;
    setOpen(false);
    resolve?.(value as never);
  }
  // Escape, the backdrop and Cancel all mean "no" (false for a confirm, null for a prompt).
  const dismiss = () => finish(req?.kind === "confirm" ? false : null);
  const destructive = req?.kind === "confirm" && !!req.destructive;

  return (
    <DialogsContext.Provider value={dialogs}>
      {children}
      <Dialog open={open} onOpenChange={(o) => !o && dismiss()}>
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          {req && (
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (req.kind === "confirm") finish(true);
                else if (text.trim()) finish(text.trim());
              }}
            >
              <DialogHeader
                className={
                  destructive
                    ? "grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1"
                    : undefined
                }
              >
                {destructive && (
                  <span
                    aria-hidden
                    className="row-span-2 grid size-10 place-items-center rounded-full bg-destructive/10 text-destructive"
                  >
                    <TriangleAlert className="size-5" />
                  </span>
                )}
                <DialogTitle className="text-lg leading-snug font-bold">
                  {req.title}
                </DialogTitle>
                {req.description && (
                  <DialogDescription>{req.description}</DialogDescription>
                )}
              </DialogHeader>

              {req.kind === "prompt" && (
                <div className="grid gap-2">
                  <Label htmlFor="dialog-prompt">{req.label}</Label>
                  <Input
                    id="dialog-prompt"
                    autoFocus
                    autoComplete="off"
                    placeholder={req.placeholder}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="h-10"
                  />
                </div>
              )}

              <DialogFooter>
                {/* A destructive question starts on Cancel, so a stray Enter cannot delete anything. */}
                <Button
                  type="button"
                  variant="outline"
                  onClick={dismiss}
                  autoFocus={destructive}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant={destructive ? "destructive" : "signal"}
                  className={
                    destructive
                      ? "bg-destructive text-white hover:bg-destructive/90"
                      : undefined
                  }
                  disabled={req.kind === "prompt" && !text.trim()}
                  autoFocus={req.kind === "confirm" && !destructive}
                >
                  {req.confirmLabel ??
                    (req.kind === "confirm" ? "Confirm" : "Create")}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </DialogsContext.Provider>
  );
}
