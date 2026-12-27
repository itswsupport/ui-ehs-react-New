import { cn } from "@/lib/utils";
import Label from "./Label";

export const INPUT_CLASS =
  "w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#3482AE] focus:outline-none focus:ring-1 focus:ring-[#3482AE]";

const BUTTONS = {
  primary: "bg-[#3482AE] text-white hover:bg-[#2a6d8f] border-[#3482AE]",
  outline: "bg-white text-[#3482AE] hover:bg-[#3482AE] hover:text-white border-[#3482AE]",
  danger: "bg-[#dc3545] text-white hover:opacity-90 border-[#dc3545]",
};

export function ActionButton({ variant = "primary", className, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "rounded border px-6 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50",
        BUTTONS[variant],
        className
      )}
      {...props}
    />
  );
}

/** Centred row of buttons that closes a card. Never printed. */
export function ButtonRow({ children }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 border-t border-gray-200 px-4 py-4 print:hidden">
      {children}
    </div>
  );
}

/** One band of a card: blue numbered heading, then its content. */
export function Section({ title, className, children }) {
  return (
    <section className={cn("border-b border-gray-200 last:border-b-0", className)}>
      <h3 className="px-4 pt-4 pb-3 text-[13px] font-bold uppercase text-[#3482AE]">{title}</h3>
      <div className="px-4 pb-4">{children}</div>
    </section>
  );
}

/** Read-only value in the light-blue box. Grows with its text, on screen and on paper. */
export function Field({ label, value, className }) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      <div className="flex min-h-[30px] items-center rounded border border-[#cbeefa] bg-[#e6f2ff] px-3 py-1 text-sm">
        <span className="min-w-0 whitespace-pre-line break-words">{value || " "}</span>
      </div>
    </div>
  );
}

export function TextInput({ label, required, id, className, ...props }) {
  return (
    <div className={className}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <input id={id} className={INPUT_CLASS} {...props} />
    </div>
  );
}

export function TextArea({ label, required, id, className, value, maxLength, ...props }) {
  return (
    <div className={className}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <textarea
        id={id}
        value={value}
        maxLength={maxLength}
        className={INPUT_CLASS}
        {...props}
      />
      {maxLength ? (
        <p className="text-right text-[11px] text-gray-500">
          {value.length}/{maxLength} characters
        </p>
      ) : null}
    </div>
  );
}

export const TH = "px-3 py-2 text-left font-semibold";
export const TD = "px-3 py-2 text-gray-700";

/** Plain blue-headed table that scrolls inside its own box on narrow screens. */
export function PlainTable({ head, children, className }) {
  return (
    <div className="w-full min-w-0 overflow-x-auto print:overflow-visible">
      <table className={cn("w-full border-collapse text-sm", className)}>
        <thead className="bg-[#3482AE] text-white">{head}</thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-3 text-center text-gray-500">
        {children}
      </td>
    </tr>
  );
}
