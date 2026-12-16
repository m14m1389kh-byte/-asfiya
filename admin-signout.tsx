"use client";

export function AdminSignout() {
  async function logout() {
    await fetch("/api/auth/logout", { method:"POST" });
    window.location.assign("/admin/login");
  }
  return <button type="button" onClick={logout} className="btn btn-secondary" style={{ position:"fixed", bottom:52, left:18, minHeight:38 }}>خروج امن</button>;
}
