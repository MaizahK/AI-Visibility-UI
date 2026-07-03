import type { InputHTMLAttributes } from "react";

export function Slider(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="range"
      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-brand-600 dark:bg-slate-700"
      {...props}
    />
  );
}
