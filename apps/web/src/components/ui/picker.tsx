"use client";

import { cn } from "cn";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface PickerOption {
  value: string;
  label: string;
}

/**
 * Our own dropdown, in place of the browser's `<select>` (whose list the OS draws and we cannot style).
 * Works controlled (`value` + `onValueChange`) or inside a form (`name` + `defaultValue`).
 * An empty `value` shows the placeholder, so callers need no "Choose…" option.
 */
export function Picker({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Choose…",
  name,
  id,
  disabled,
  className,
  "aria-label": ariaLabel,
}: {
  options: readonly PickerOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <Select
      items={options}
      name={name}
      disabled={disabled}
      // `null` is how Base UI says "nothing chosen"; "" from callers means the same.
      {...(value !== undefined ? { value: value || null } : {})}
      {...(defaultValue !== undefined ? { defaultValue } : {})}
      onValueChange={(v) => onValueChange?.((v as string | null) ?? "")}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          "h-9 w-full min-w-32 cursor-pointer bg-card px-3 font-medium shadow-xs hover:border-foreground/40",
          className,
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger={false}
        className="min-w-44 p-1"
      >
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className="py-1.5">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
