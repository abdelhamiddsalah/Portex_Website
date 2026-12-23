"use client";

import { useEffect, useState } from "react";
import { Badge, Th, aBox, aBtn, aCell, aInput, aLabel, aTitle } from "@/components/AdminUi";
import { logAction } from "@/lib/audit";
import { PERMISSIONS, ROLE_LABEL, loadUsers, saveUsers, type AdminRole, type StaffUser } from "@/lib/adminUsers";

const ROLES = Object.keys(ROLE_LABEL) as AdminRole[];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

export default function AdminUsersPage() {
  const [users, setUsers] = useState<StaffUser[] | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("dispatcher");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    setUsers(loadUsers());
  }, []);

  if (!users) return <p className="text-muted">جاري التحميل...</p>;

  const commit = (next: StaffUser[]) => { setUsers(next); saveUsers(next); };
  const reset = () => { setName(""); setEmail(""); setRole("dispatcher"); setEditingId(null); setError(""); };
  const activeSupers = (list: StaffUser[]) => list.filter((u) => u.role === "super_admin" && u.active).length;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const mail = email.trim().toLowerCase();
    if (!name.trim()) return setError("اكتب الاسم");
    if (!/^\S+@\S+\.\S+$/.test(mail)) return setError("الإيميل مش صحيح");
    if (users!.some((u) => u.email === mail && u.id !== editingId)) return setError("الإيميل ده مسجّل قبل كده");
    const old = users!.find((u) => u.id === editingId);
    if (old && old.role === "super_admin" && role !== "super_admin" && activeSupers(users!) <= 1) return setError("لازم يفضل أدمن رئيسي نشط واحد على الأقل");
    // TODO: الـ API بيبعت لينك لتعيين كلمة السر، والـ 2FA إجباري عند أول دخول
    if (editingId) {
      commit(users!.map((u) => (u.id === editingId ? { ...u, name: name.trim(), email: mail, role } : u)));
      logAction({ action: "تعديل أدمن", target: name.trim(), before: old ? ROLE_LABEL[old.role] : "-", after: ROLE_LABEL[role], reason: "-" });
      setStatus("تم تعديل الأدمن");
    } else {
      commit([...users!, { id: uid(), name: name.trim(), email: mail, role, twoFactor: false, lastLogin: "-", active: true }]);
      logAction({ action: "إضافة أدمن", target: name.trim(), before: "-", after: `الدور: ${ROLE_LABEL[role]}`, reason: "-" });
      setStatus("تم إضافة الأدمن");
    }
    reset();
  }

  function edit(u: StaffUser) {
    setName(u.name); setEmail(u.email === "-" ? "" : u.email); setRole(u.role); setEditingId(u.id); setError(""); setStatus("");
  }

  function toggle(u: StaffUser) {
    if (u.active && u.role === "super_admin" && activeSupers(users!) <= 1) {
      return setStatus("مينفعش توقف آخر أدمن رئيسي نشط.");
    }
    commit(users!.map((x) => (x.id === u.id ? { ...x, active: !x.active } : x)));
    logAction({ action: u.active ? "إيقاف أدمن" : "تفعيل أدمن", target: u.name, before: u.active ? "نشط" : "موقوف", after: u.active ? "موقوف" : "نشط", reason: "-" });
    setStatus(u.active ? "تم إيقاف الأدمن" : "تم تفعيل الأدمن");
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] font-extrabold text-navy">المستخدمون والصلاحيات</h1>

      <div className="grid items-start gap-5 xl:grid-cols-[2fr_1fr]">
        <section className={aBox}>
          <h2 className={aTitle}>فريق Portex</h2>
          <div className="overflow-x-auto">
            <table className="stack w-full min-w-[680px] border-collapse">
              <thead><tr><Th>الاسم</Th><Th>الدور</Th><Th>2FA</Th><Th>آخر دخول</Th><Th>الحالة</Th><Th /></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className={`${aCell} font-bold`}>{u.name}<div dir="ltr" className="text-start text-xs font-normal text-muted">{u.email}</div></td>
                    <td className={aCell}>{ROLE_LABEL[u.role]}</td>
                    <td className={aCell}>{u.twoFactor ? <Badge tone="green">مفعّل</Badge> : <Badge tone="amber">غير مفعّل</Badge>}</td>
                    <td className={aCell}>{u.lastLogin}</td>
                    <td className={aCell}>{u.active ? <Badge tone="green">نشط</Badge> : <Badge tone="amber">موقوف</Badge>}</td>
                    <td className={aCell}>
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => edit(u)} className={`${aBtn} border-2 border-navy text-navy hover:bg-navy/5`}>تعديل</button>
                        <button type="button" onClick={() => toggle(u)} className={`${aBtn} border-2 ${u.active ? "border-amber-800 text-amber-800 hover:bg-amber-50" : "border-green-800 text-green-800 hover:bg-green-50"}`}>{u.active ? "إيقاف" : "تفعيل"}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {status && <p role="status" className="mt-3 rounded-xl bg-green-100 px-4 py-2.5 text-sm text-green-800">{status}</p>}
        </section>

        <section className={aBox}>
          <h2 className={aTitle}>{editingId ? "تعديل أدمن" : "إضافة أدمن"}</h2>
          <form onSubmit={submit} noValidate>
            <label htmlFor="u-name" className={`${aLabel} !mt-0`}>الاسم</label>
            <input id="u-name" className={aInput} value={name} onChange={(e) => setName(e.target.value)} />
            <label htmlFor="u-mail" className={aLabel}>البريد الإلكتروني</label>
            <input id="u-mail" type="email" dir="ltr" className={`${aInput} text-start`} value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="u-role" className={aLabel}>الدور</label>
            <select id="u-role" className={aInput} value={role} onChange={(e) => setRole(e.target.value as AdminRole)}>
              {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </select>
            <p className="mt-3 text-[13px] leading-6 text-muted">هيوصله لينك لتعيين كلمة سر، والمصادقة الثنائية إجبارية عند أول دخول.</p>
            {error && <p role="alert" className="mt-2 text-sm font-semibold text-red-800">{error}</p>}
            <div className="mt-3 flex gap-2">
              <button type="submit" className={`${aBtn} !min-h-11 flex-1 bg-orange text-navy hover:bg-[#ff8d3a]`}>{editingId ? "حفظ التعديلات" : "إضافة"}</button>
              {editingId && <button type="button" onClick={reset} className={`${aBtn} !min-h-11 border-2 border-navy text-navy hover:bg-navy/5`}>إلغاء</button>}
            </div>
          </form>
        </section>
      </div>

      <section className={aBox}>
        <h2 className={aTitle}>مصفوفة الصلاحيات</h2>
        <div className="overflow-x-auto">
          <table className="stack w-full min-w-[640px] border-collapse">
            <thead><tr><Th>الصلاحية</Th>{ROLES.map((r) => <Th key={r}>{ROLE_LABEL[r]}</Th>)}</tr></thead>
            <tbody>
              {PERMISSIONS.map((p) => (
                <tr key={p.name}>
                  <td className={`${aCell} font-bold`}>{p.name}</td>
                  {ROLES.map((r) => (
                    <td key={r} className={aCell}>
                      {p.roles.includes(r) ? <Badge tone="green">✓<span className="sr-only"> مسموح</span></Badge> : <Badge tone="gray">—<span className="sr-only"> غير مسموح</span></Badge>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] leading-6 text-muted">
          كل دور ياخد أقل صلاحية تكفي شغله. المصفوفة دي للعرض، والصلاحيات بتتطبق فعليًا في الـ backend، ولسه مفيش تقييد حسب الدور في اللوحة دي.
        </p>
      </section>
    </div>
  );
}
