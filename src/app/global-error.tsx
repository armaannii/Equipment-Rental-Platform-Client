"use client";
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en"><body style={{ fontFamily: "system-ui", textAlign: "center", padding: "6rem 1rem" }}>
      <h1>Something went wrong</h1>
      <p>Please try again.</p>
      <button onClick={reset} style={{ marginTop: "1rem", padding: "0.6rem 1.2rem", cursor: "pointer" }}>Try Again</button>
    </body></html>
  );
}
