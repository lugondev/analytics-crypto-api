"use client";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function JsonPreviewToggle() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const current = searchParams?.get("showJson");
  const checked = current === "1" || current === "true";

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const params = new URLSearchParams(searchParams ? searchParams.toString() : "");
    if (e.target.checked) {
      params.set("showJson", "1");
    } else {
      params.delete("showJson");
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
    router.refresh();
  };

  return (
    <label className="mt-2 inline-flex items-center gap-2 text-sm text-gray-300">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span>Show JSON Preview</span>
    </label>
  );
}