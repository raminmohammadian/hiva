"use client";

import { useState } from "react";

const HEX = /^#[0-9a-fA-F]{6}$/;

export function ColorField({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue: string;
}) {
  const [value, setValue] = useState(HEX.test(defaultValue) ? defaultValue : "#000000");

  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="size-9 shrink-0 cursor-pointer border border-[#ddd7cb] bg-white"
        aria-label={`انتخابگر رنگ ${label}`}
      />
      <input type="hidden" name={name} value={value} />
      <div className="min-w-0 flex-1">
        <label className="admin-label mb-0.5" htmlFor={`${name}-hex`}>
          {label}
        </label>
        <input
          id={`${name}-hex`}
          type="text"
          value={value}
          onChange={(event) => {
            const next = event.target.value;
            setValue(next);
          }}
          onBlur={(event) => {
            if (!HEX.test(event.target.value)) setValue(value);
          }}
          maxLength={7}
          className="admin-input font-mono text-[0.72rem]"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
