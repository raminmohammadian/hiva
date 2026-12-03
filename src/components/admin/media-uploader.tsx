"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { uploadMedia } from "@/server/actions/admin-content";
import { idleState } from "@/lib/action-types";
import { SubmitButton } from "@/components/ui/submit-button";

export function MediaUploader() {
  const [state, formAction] = useActionState(uploadMedia, idleState);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label className="admin-label" htmlFor="media-file">
            فایل تصویر
          </label>
          <input
            id="media-file"
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            required
            className="admin-input py-1.5 text-[0.78rem]"
          />
        </div>
        <div className="sm:w-40">
          <label className="admin-label" htmlFor="media-folder">
            پوشه
          </label>
          <input id="media-folder" name="folder" className="admin-input" placeholder="library" dir="ltr" />
        </div>
        <div className="sm:w-56">
          <label className="admin-label" htmlFor="media-alt">
            متن جایگزین
          </label>
          <input id="media-alt" name="alt" className="admin-input" placeholder="تصویر را توصیف کنید" />
        </div>
        <div className="flex items-end">
          <SubmitButton className="admin-btn admin-btn-primary" pendingLabel="در حال بارگذاری…">
            <Upload className="size-3.5" /> بارگذاری
          </SubmitButton>
        </div>
      </div>
      {state.status !== "idle" ? (
        <p className={`text-[0.75rem] ${state.status === "error" ? "text-[#99372a]" : "text-[#3d5a35]"}`}>
          {state.message}
        </p>
      ) : null}
      <p className="text-[0.68rem] text-[#9a9b94]">
        JPG، PNG، WebP یا AVIF تا ۸ مگابایت. تصاویر به WebP تبدیل و در کتابخانهٔ محلی ذخیره می‌شوند.
      </p>
    </form>
  );
}
