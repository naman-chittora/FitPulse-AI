import { Dialog } from "radix-ui";
import { X, ChevronDown } from "lucide-react";
export { Button } from "./button";
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open onOpenChange={(v) => !v && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content aria-describedby={undefined} className="dialog">
          <div className="row justify-between mb-5">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close aria-label="Close" className="icon">
              <X />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Select({
  options,
  value,
  change,
  label,
  icon,
}: {
  options: string[];
  value: string;
  change: (s: string) => void;
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="select">
      {icon}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown size={16} />
    </div>
  );
}
