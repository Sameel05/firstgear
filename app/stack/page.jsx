export default function Architecture() {
  return (
    <section className="portal">
      <a className="logo" href="/">
        FirstGear OS
      </a>
      <h2>How FirstGear works</h2>
      <p>
        One school, three portals. A vehicle breakdown changes the instructor’s
        schedule, the admin’s action list and the learner’s booking in the same
        transaction.
      </p>
      <div className="grid">
        {[
          [
            "Interface",
            "React 19",
            "Responsive components, CSS and Lucide icons. Vinext implements Next.js App Router conventions on Vite.",
          ],
          [
            "Backend",
            "Cloudflare Workers",
            "TypeScript HTTP handlers call a shared JavaScript rules engine for reservations, training and fees.",
          ],
          [
            "Database",
            "Cloudflare D1",
            "SQLite records with Drizzle migrations. A revision check rejects competing edits to the same school.",
          ],
          [
            "Identity",
            "Web Crypto",
            "Salted password hashes and server-side sessions. Six-digit codes expire after five minutes. Email transport is optional.",
          ],
        ].map(([tag, name, detail]) => (
          <article key={tag}>
            <small>{tag}</small>
            <h3>{name}</h3>
            <p>{detail}</p>
          </article>
        ))}
      </div>
      <h3>Try the breakdown scenario</h3>
      <p>
        Open Admin → Simulation → Car 7 breakdown, then Schedule → Assign
        replacement. Switch to the Learner portal and check Aarav’s new vehicle
        and remaining credits.
      </p>
      <a className="btn" href="/?demo=1">
        Launch demo
      </a>
      <p>
        Hackathon environment · Shared guest sample data or one isolated school
        per account. Portal switching is for evaluation. Payments, parent
        delivery and pickups are simulations.
      </p>
    </section>
  );
}
