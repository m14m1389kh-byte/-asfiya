export default function MaintenancePage() {
  return (
    <main style={{ minHeight:"100vh",display:"grid",placeItems:"center",padding:20,textAlign:"center" }}>
      <section className="card" style={{ maxWidth:620,padding:"clamp(24px,6vw,48px)" }}>
        <p className="eyebrow">حالت نگهداری</p>
        <h1>سایت موقتاً در دسترس نیست</h1>
        <p className="muted">عملیات نگهداری در حال انجام است. لطفاً کمی بعد دوباره مراجعه کنید.</p>
      </section>
    </main>
  );
}
