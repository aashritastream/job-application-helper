export default function Navbar() {
  return (
    <nav style={{
      background: "#1B4F72", color: "white", padding: "12px 24px",
      display: "flex", alignItems: "center", gap: 12,
    }}>
      <div>
        <div style={{ fontSize: 18, fontWeight: "bold", letterSpacing: -0.5 }}>
          AI Job Application Helper
        </div>
        <div style={{ fontSize: 11, opacity: 0.7, marginTop: 1 }}>
          Powered by Claude
        </div>
      </div>
      <div style={{
        marginLeft: "auto", background: "rgba(255,255,255,0.15)",
        borderRadius: 4, padding: "3px 10px", fontSize: 11,
      }}>
        Portfolio Project · Aashrita Natesan
      </div>
    </nav>
  );
}
