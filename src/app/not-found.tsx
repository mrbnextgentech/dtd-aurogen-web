import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        padding: "80px 24px",
        textAlign: "center",
        fontFamily: "sans-serif",
        background: "#0b0b0f",
        color: "#fff",
        minHeight: "100vh",
      }}
    >
      <h1>Oops! Page not found!</h1>
      <p>The page you are looking for does not exist in the mirrored Auregon demo.</p>
      <p>
        <Link href="/" style={{ color: "#a78bfa" }}>
          Back to home
        </Link>
      </p>
    </main>
  );
}
