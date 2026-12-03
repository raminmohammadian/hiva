import { Eye, Send, Undo2, CheckCircle2, Clock } from "lucide-react";
import { publishTheme, discardThemeDraft, enableThemePreview, saveThemeDraft } from "@/server/actions/admin-content";
import type { SiteThemeConfig } from "@/lib/theme";
import { formatDateTime } from "@/lib/utils";

export function ThemeStatusPanel({
  hasUnpublishedChanges,
  publishedAt,
  returnTo,
}: {
  hasUnpublishedChanges: boolean;
  publishedAt: Date | null;
  returnTo: string;
}) {
  return (
    <div className="admin-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        {hasUnpublishedChanges ? (
          <Clock className="mt-0.5 size-4 text-[#7a5a24]" />
        ) : (
          <CheckCircle2 className="mt-0.5 size-4 text-[#3d5a35]" />
        )}
        <div>
          <p className="text-[0.85rem]">
            {hasUnpublishedChanges ? "تغییرات پیش‌نویس هنوز منتشر نشده است" : "سایت زنده به‌روز است"}
          </p>
          <p className="mt-0.5 text-[0.72rem] text-[#8a8b84]">
            {publishedAt
              ? `آخرین انتشار ${formatDateTime(publishedAt)}`
              : "این پیکربندی هرگز منتشر نشده است"}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <form action={enableThemePreview}>
          <button type="submit" className="admin-btn admin-btn-ghost">
            <Eye className="size-3.5" /> پیش‌نمایش پیش‌نویس در سایت
          </button>
        </form>
        <form action={discardThemeDraft}>
          <input type="hidden" name="returnTo" value={returnTo} />
          <button type="submit" className="admin-btn admin-btn-ghost">
            <Undo2 className="size-3.5" /> دور ریختن پیش‌نویس
          </button>
        </form>
        <form action={publishTheme}>
          <input type="hidden" name="returnTo" value={returnTo} />
          <button type="submit" className="admin-btn admin-btn-primary">
            <Send className="size-3.5" /> انتشار تغییرات
          </button>
        </form>
      </div>
    </div>
  );
}

/** Emits hidden inputs so a partial theme form does not reset the rest. */
export function ThemeHiddenFields({
  theme,
  include,
  returnTo,
}: {
  theme: SiteThemeConfig;
  include: "colors" | "typography";
  returnTo: string;
}) {
  const fields: Record<string, string | number> = {};
  if (include === "colors") {
    fields.color_ink = theme.colors.ink;
    fields.color_background = theme.colors.background;
    fields.color_surface = theme.colors.surface;
    fields.color_sage = theme.colors.sage;
    fields.color_taupe = theme.colors.taupe;
    fields.color_muted = theme.colors.muted;
    fields.color_line = theme.colors.line;
    fields.color_accent = theme.colors.accent;
    fields.color_onAccent = theme.colors.onAccent;
    fields.radius = theme.layout.radius;
    fields.sectionSpacing = theme.layout.sectionSpacing;
    fields.containerWidth = theme.layout.containerWidth;
    fields.buttonStyle = theme.layout.buttonStyle;
    fields.productImageRatio = theme.layout.productImageRatio;
  } else {
    fields.headingFamily = theme.typography.headingFamily;
    fields.bodyFamily = theme.typography.bodyFamily;
    fields.persianFamily = theme.typography.persianFamily;
    fields.baseSize = theme.typography.baseSize;
    fields.h1Size = theme.typography.h1Size;
    fields.h2Size = theme.typography.h2Size;
    fields.h3Size = theme.typography.h3Size;
    fields.headingWeight = theme.typography.headingWeight;
    fields.bodyWeight = theme.typography.bodyWeight;
    fields.headingLineHeight = theme.typography.headingLineHeight;
    fields.bodyLineHeight = theme.typography.bodyLineHeight;
    fields.headingTracking = theme.typography.headingTracking;
  }

  return (
    <>
      <input type="hidden" name="returnTo" value={returnTo} />
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={String(value)} />
      ))}
    </>
  );
}

export function ThemeSaveButton({ label = "ذخیرهٔ پیش‌نویس" }: { label?: string }) {
  return (
    <button type="submit" formAction={saveThemeDraft} className="admin-btn admin-btn-primary">
      {label}
    </button>
  );
}
