export default function Home() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#0c0c10",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#fff",
      fontFamily: "'Inter', sans-serif",
    }}>
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: 48, fontWeight: 900, letterSpacing: -1.5 }}>Strength Log</h1>
        <p style={{ color: "rgba(255,255,255,0.3)", marginTop: 8 }}>Track. Lift. Grow.</p>
      </div>
    </div>
  );
}
