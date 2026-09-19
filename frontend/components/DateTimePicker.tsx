"use client";

interface DateTimePickerProps {
  value: string;
  onChange: (value: string) => void;
}

export default function DateTimePicker({ value, onChange }: DateTimePickerProps) {
  // Minimum: 5 minutes from now
  const now = new Date();
  now.setMinutes(now.getMinutes() + 5);
  const min = now.toISOString().slice(0, 16);

  return (
    <div>
      <label className="label-brand">
        Schedule Reveal Time{" "}
        <span className="text-gray-400 font-normal">(optional)</span>
      </label>
      <input
        type="datetime-local"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        className="input-brand"
      />
      <p className="text-xs text-gray-400 mt-1.5">
        Leave empty for an immediate reveal. Otherwise, recipients will see a
        countdown until the scheduled time.
      </p>
      <p className="text-xs text-gray-400 mt-1">
        Times are in your local timezone ({Intl.DateTimeFormat().resolvedOptions().timeZone}).
      </p>
    </div>
  );
}
