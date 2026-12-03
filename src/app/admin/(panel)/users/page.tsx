import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { createTeamMember, updateUserAccess } from "@/server/actions/admin-content";
import { AdminPageHeader, Badge, Flash, Section } from "@/components/admin/ui";
import { formatDate, initials } from "@/lib/utils";

type SearchParams = Promise<{ saved?: string; error?: string }>;

const roleLabels: Record<string, string> = {
  ADMIN: "مدیر",
  STAFF: "کارمند",
  CUSTOMER: "مشتری",
};

export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const current = await getSessionUser();
  const users = await db.user.findMany({ orderBy: [{ role: "asc" }, { createdAt: "desc" }] });
  const team = users.filter((user) => user.role !== "CUSTOMER");
  const customers = users.filter((user) => user.role === "CUSTOMER");

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="سیستم"
        title="تیم و دسترسی"
        description="پایهٔ نقش‌ها: مدیر دسترسی کامل دارد، کارمند کاتالوگ و محتوا را اداره می‌کند و مشتری حساب فروشگاه است."
      />
      <Flash saved={params.saved} error={params.error} />

      <Section title="افزودن عضو تیم" description="یک ورود برای استودیو بسازید. رمز را امن به او برسانید و بخواهید تغییرش دهد.">
        <form action={createTeamMember} className="grid gap-3 sm:grid-cols-5">
          <div>
            <label className="admin-label">نام</label>
            <input name="name" className="admin-input" required />
          </div>
          <div>
            <label className="admin-label">ایمیل</label>
            <input name="email" type="email" className="admin-input" required dir="ltr" />
          </div>
          <div>
            <label className="admin-label">رمز موقت</label>
            <input name="password" type="text" minLength={8} className="admin-input" required dir="ltr" />
          </div>
          <div>
            <label className="admin-label">نقش</label>
            <select name="role" className="admin-input">
              <option value="STAFF">کارمند</option>
              <option value="ADMIN">مدیر</option>
            </select>
          </div>
          <div className="flex items-end">
            <button type="submit" className="admin-btn admin-btn-primary w-full">
              افزودن عضو
            </button>
          </div>
        </form>
      </Section>

      <Section title="تیم استودیو" description={`${team.length} حساب با دسترسی به پنل`}>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>عضو</th>
                <th>نقش</th>
                <th className="hidden sm:table-cell">عضویت</th>
                <th>وضعیت</th>
                <th className="text-end">دسترسی</th>
              </tr>
            </thead>
            <tbody>
              {team.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-7 items-center justify-center rounded-full bg-[#f1eee6] text-[0.62rem]">
                        {initials(user.name)}
                      </span>
                      <div>
                        <p className="text-[0.8rem]">
                          {user.name} {user.id === current?.id ? <span className="text-[0.66rem] text-[#8a8b84]">(شما)</span> : null}
                        </p>
                        <p className="text-[0.68rem] text-[#8a8b84]" dir="ltr">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Badge tone={user.role === "ADMIN" ? "info" : "neutral"}>{roleLabels[user.role] ?? user.role}</Badge>
                  </td>
                  <td className="hidden text-[0.72rem] text-[#8a8b84] sm:table-cell">{formatDate(user.createdAt)}</td>
                  <td>
                    <Badge tone={user.isActive ? "success" : "danger"}>{user.isActive ? "فعال" : "غیرفعال"}</Badge>
                  </td>
                  <td>
                    <div className="flex flex-wrap items-center justify-end gap-1">
                      {user.id !== current?.id ? (
                        <>
                          <form action={updateUserAccess}>
                            <input type="hidden" name="id" value={user.id} />
                            <input type="hidden" name="action" value={user.role === "ADMIN" ? "make-staff" : "make-admin"} />
                            <button type="submit" className="admin-btn admin-btn-ghost">
                              {user.role === "ADMIN" ? "تبدیل به کارمند" : "تبدیل به مدیر"}
                            </button>
                          </form>
                          <form action={updateUserAccess}>
                            <input type="hidden" name="id" value={user.id} />
                            <input type="hidden" name="action" value="toggle" />
                            <button type="submit" className={`admin-btn ${user.isActive ? "admin-btn-danger" : "admin-btn-ghost"}`}>
                              {user.isActive ? "غیرفعال کردن" : "فعال کردن"}
                            </button>
                          </form>
                        </>
                      ) : (
                        <span className="text-[0.68rem] text-[#9a9b94]">نشست کنونی</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="حساب‌های مشتری" description="حساب‌های فروشگاه. تغییر دسترسی اینجا روی ورود مشتری اثر می‌گذارد.">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>مشتری</th>
                <th className="hidden sm:table-cell">عضویت</th>
                <th>وضعیت</th>
                <th className="text-end">دسترسی</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <p className="text-[0.8rem]">{user.name}</p>
                    <p className="text-[0.68rem] text-[#8a8b84]" dir="ltr">{user.email}</p>
                  </td>
                  <td className="hidden text-[0.72rem] text-[#8a8b84] sm:table-cell">{formatDate(user.createdAt)}</td>
                  <td>
                    <Badge tone={user.isActive ? "success" : "danger"}>{user.isActive ? "فعال" : "غیرفعال"}</Badge>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <form action={updateUserAccess}>
                        <input type="hidden" name="id" value={user.id} />
                        <input type="hidden" name="action" value="toggle" />
                        <button type="submit" className={`admin-btn ${user.isActive ? "admin-btn-danger" : "admin-btn-ghost"}`}>
                          {user.isActive ? "غیرفعال کردن" : "فعال کردن"}
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {customers.length === 0 ? <p className="py-6 text-center text-[0.8rem] text-[#8a8b84]">هنوز حساب مشتری ساخته نشده است.</p> : null}
        </div>
      </Section>
    </div>
  );
}
