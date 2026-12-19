"use client";
import { useState } from "react";
export default function Extras({
  data: s,
  user,
  p,
  r,
  i,
  kStaff,
  tab,
  save,
  open,
  T,
  I,
  go,
  progress,
  team,
  courses,
  money,
  vehicle,
  date,
}) {
  const [docError, Err] = useState("");
  const [query, Q] = useState("");
  const due = s.people.filter((x) => x.paid < x.fee),
    off = s.fleet.filter((x) => x.off),
    active = s.jobs.filter((x) => x.status === "Booked"),
    done = s.jobs.filter((x) => x.status === "Completed"),
    maintenance = s.fleet.filter(
      (x) => x.service <= date(30) || x.insurance <= date(30) || x.off,
    );
  let grades = Object.entries(p.ratings).sort((a, b) => a[1] - b[1]),
    score = grades.length
      ? Math.round((grades.reduce((a, [, n]) => a + n, 0) * 20) / grades.length)
      : 0;
  let report = (
    <article>
      <h3>Readiness</h3>Practical skills · {score}%
      <progress value={score} max="100" />
      Theory ·{" "}
      {p.tests.length
        ? Math.round((p.tests.at(-1) * 100) / 3) + "%"
        : "Take a mock test"}
      <p>{p.approval || "Instructor review pending"}</p>
      {grades.length > 0 && <p>Next practice · {p.focus || grades[0][0]}</p>}
    </article>
  );
  if (tab === "Documents")
    return !user ? (
      <p>
        <a className="back" href="/login">
          Sign in
        </a>{" "}
        to store sample documents in your isolated demo.
      </p>
    ) : (
      <>
        {r === 2 && (
          <select value={i} onChange={(e) => I(+e.target.value)}>
            {s.people.map((x, b) => (
              <option key={b} value={b}>
                {x.name}
              </option>
            ))}
          </select>
        )}
        <p>
          Fictional files only · PDF, PNG or JPEG up to 2 MB. Never upload real
          ID documents.
        </p>
        {docError && <p role="alert">{docError}</p>}
        {[
          "Identity proof",
          "Address proof",
          "Photo",
          "Learner licence",
          "Signed form",
        ].map((doc, b) => {
          let url = "/api/documents?learner=" + i + "&type=" + b,
            status = p.docs?.[b];
          async function upload(file) {
            Err("");
            try {
              let res = await fetch(url, {
                method: file ? "POST" : "DELETE",
                headers: { "x-firstgear": "sample" },
                body: file || null,
              });
              if (!res.ok) {
                Err((await res.json()).error);
                return;
              }
              save("document", {
                k: b,
                form: { status: file ? "Under review" : "" },
              });
            } catch {
              Err("Unable to save document.");
            }
          }
          return (
            <article key={b}>
              <h3>{doc}</h3>
              {status || "Pending"}
              {r === 0 && (
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) =>
                    e.target.files.length && upload(e.target.files[0])
                  }
                />
              )}
              {status && (
                <div className="actions">
                  <a className="btn" href={url}>
                    Download
                  </a>
                  {r === 2 ? (
                    ["Verified", "Replacement required"].map((x) => (
                      <button
                        key={x}
                        onClick={() =>
                          save("document", { k: b, form: { status: x } })
                        }
                      >
                        {x}
                      </button>
                    ))
                  ) : (
                    <button onClick={() => upload(null)}>Delete</button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </>
    );
  let stats = (list) => (
    <div className="grid">
      {list.map(([title, n]) => (
        <article key={title}>
          <small>{title}</small>
          <div className="stat">{n}</div>
        </article>
      ))}
    </div>
  );
  let totals = s.prices.map((_, b) =>
      s.payments.filter((x) => x.c === b).reduce((a, x) => a + x.amount, 0),
    ),
    outstanding = s.people.reduce((a, x) => a + x.fee - x.paid, 0);
  if (tab === "Overview" && r === 0)
    return (
      <>
        {p.paused && <p>Course paused</p>}
        {report}
      </>
    );
  if (tab === "Overview" && r === 2)
    return (
      <>
        {stats([
          ["Today", active.filter((x) => x.d === date()).length],
          ["Open enquiries", s.leads.filter((x) => x.status === "New").length],
          ["Vehicles available", 18 - off.length],
          ["Completed lessons", done.length],
        ])}
        <button onClick={() => T("Actions")}>Open action centre</button>
      </>
    );
  if (tab === "Actions")
    return (
      <>
        {[
          ["Maintenance", maintenance.length, "Fleet"],
          [
            "Unassigned lessons",
            s.jobs.filter((x) => x.status === "Reassign").length,
            "Schedule",
          ],
          ["Outstanding fees", due.length, "Learners"],
          [
            "LL expiry within 30 days",
            s.people.filter((x) => x.expiry && x.expiry <= date(30)).length,
            "Learners",
          ],
          [
            "Open requests",
            s.tickets?.filter((x) => !x.closed).length || 0,
            "Support",
          ],
          [
            "Upcoming tests",
            s.people.filter((x) => x.testDate >= date()).length,
            "Learners",
          ],
          [
            "New enquiries",
            s.leads.filter((x) => x.status === "New").length,
            "Enquiries",
          ],
        ].map(([a, b, c]) => (
          <div className="line" key={a}>
            {a} · {b}
            <button onClick={() => T(c)}>Review</button>
          </div>
        ))}
      </>
    );
  if (tab === "Simulation")
    return (
      <>
        <p>
          These changes affect your demo records. Use Settings to reset the
          school.
        </p>
        <div className="actions">
          <button
            onClick={() =>
              save("off", { k: 6, form: { reason: "Engine failure" } })
            }
          >
            {s.fleet[6].off ? "Clear Car 7" : "Car 7 breakdown"}
          </button>
          <button onClick={() => save("leave", { k: 0, d: date(1) })}>
            Anjali sick tomorrow
          </button>
          {[
            "Insurance",
            "Service",
            "Expiry",
            "Failed test",
            "Waitlist",
            "Parent",
          ].map((event, b) => (
            <button
              key={event}
              onClick={() => save("sim", { form: { event } })}
            >
              {
                [
                  "Insurance due",
                  "Overdue service",
                  "LL expiring",
                  "Failed RTO test",
                  "Cancel & alert waitlist",
                  "Send parent summary",
                ][b]
              }
            </button>
          ))}
        </div>
        <p>{s.logs.slice(0, 3).join(" • ")}</p>
        <button onClick={() => T("Actions")}>Inspect actions</button>
      </>
    );
  if (tab === "Passport")
    return (
      <>
        <h3>
          {p.name} · FG-{1000 + i}
        </h3>
        <p>
          {courses[p.c]} · {p.used} credits used · {p.stage}
        </p>
        {report}
        {progress}
        {p.notes.map((a, b) => (
          <p key={b}>{a}</p>
        ))}
        {p.stage === "Passed" && (
          <article>
            <h3>FirstGear course completion</h3>
            {p.name} · {courses[p.c]} · School record only. This is not a
            driving licence.<p>Referral code FG-{1000 + i}</p>
          </article>
        )}
        <button onClick={() => window.print()}>Print / Save PDF</button>
      </>
    );
  if (tab === "Support")
    return (
      <>
        {r === 0 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save("ticket", {
                form: Object.fromEntries(new FormData(e.target)),
              });
              e.target.reset();
            }}
          >
            <label>
              Topic
              <select name="type">
                <option>Support</option>
                <option>Complaint</option>
                <option>Pause or resume</option>
                <option>Review</option>
              </select>
            </label>
            <label>
              Feedback
              <input required name="message" />
            </label>
            <button>Send to admin</button>
          </form>
        )}
        {s.tickets?.map(
          (x, b) =>
            (r === 2 || x.i === i) && (
              <article key={b}>
                {s.people[x.i].name} · {x.type} · {x.message} ·{" "}
                {x.closed ? "Resolved" : "Open"}
                {r === 2 && !x.closed && (
                  <button onClick={() => save("resolve", { k: b })}>
                    Resolve
                  </button>
                )}
              </article>
            ),
        ) || "No requests yet"}
      </>
    );
  if (tab === "Learners")
    return (
      <details>
        <summary>Manage pauses and licence alerts</summary>
        {s.people.map((x, b) => (
          <div className="line" key={b}>
            {x.name} · LL expiry {x.expiry || "Missing"} · Test{" "}
            {x.testDate || "Pending"}
            <button onClick={() => save("pause", { i: b })}>
              {x.paused ? "Resume" : "Pause"}
            </button>
          </div>
        ))}
      </details>
    );
  if (tab === "Payroll" || tab === "Earnings")
    return team.map((name, b) => {
      if (r === 1 && b !== kStaff) return null;
      let time =
          done
            .filter((x) => x.t === b && x.d.slice(0, 7) === date().slice(0, 7))
            .reduce((a, x) => a + x.end - x.start, 0) / 3600000,
        pay = s.payroll?.[b] || { rate: 300, bonus: 0, status: "Pending" };
      return (
        <article key={b}>
          <h3>{name}</h3>
          {date().slice(0, 7)} · {time.toFixed(2)} hrs ·{" "}
          {money(Math.round(time * pay.rate + pay.bonus))} · {pay.status}
          {r === 2 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save("payroll", {
                  k: b,
                  form: Object.fromEntries(new FormData(e.target)),
                });
              }}
            >
              <label>
                Hourly rate
                <input
                  type="number"
                  name="rate"
                  min="0"
                  required
                  defaultValue={pay.rate}
                />
              </label>
              <label>
                Adjustments
                <input
                  type="number"
                  required
                  name="bonus"
                  defaultValue={pay.bonus}
                />
              </label>
              <select name="status" defaultValue={pay.status}>
                <option>Pending</option>
                <option>Approved</option>
                <option>Paid</option>
              </select>
              <button>Save payroll</button>
            </form>
          )}
        </article>
      );
    });
  if (tab === "Incidents")
    return (
      <>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save("incident", {
              form: Object.fromEntries(new FormData(e.target)),
            });
            e.target.reset();
          }}
        >
          <select name="vehicle">
            {s.fleet.map((_, b) => (
              <option key={b}>{vehicle(b)}</option>
            ))}
          </select>
          <label>
            Incident time
            <input name="when" required type="datetime-local" />
          </label>
          <label>
            Fine in ₹, if applicable
            <input name="amount" type="number" min="0" />
          </label>
          <label>
            Incident details
            <input required name="details" />
          </label>
          <button>Record incident</button>
        </form>
        {s.incidents?.map((x, b) => (
          <article key={b}>
            {x.vehicle} · {x.when} · {x.details} · ₹{x.amount || 0}
            <p>Check assignments before confirming responsibility</p>
            {s.jobs
              .filter(
                (j) =>
                  vehicle(j.v) === x.vehicle &&
                  j.d === x.when.slice(0, 10) &&
                  j.h === Number(x.when.slice(11, 13)),
              )
              .map((j, n) => (
                <p key={n}>
                  {team[j.t]} · {s.people[j.i].name}
                </p>
              ))}
            {x.paid
              ? "Paid"
              : r === 2 &&
                +x.amount > 0 && (
                  <button onClick={() => save("fine", { k: b })}>
                    Mark paid
                  </button>
                )}
          </article>
        ))}
      </>
    );
  if (tab === "Financials")
    return (
      <>
        {stats([
          ["All collected", money(totals.reduce((a, b) => a + b, 0))],
          ["Outstanding", money(outstanding)],
          ["Vehicle costs", money(s.fleet.reduce((a, x) => a + x.cost, 0))],
        ])}
        <article>
          <h3>Report finder</h3>
          <input
            placeholder="Search revenue, cost, fees or maintenance"
            onChange={(e) => Q(e.target.value.toLowerCase())}
          />
          <p>
            {!query
              ? "Search all-time records"
              : /revenue|course/.test(query)
                ? "Highest collections · " +
                  courses[totals.indexOf(Math.max(...totals))] +
                  " · " +
                  money(Math.max(...totals))
                : /fee|due|outstanding/.test(query)
                  ? money(outstanding) + " due"
                  : /cost/.test(query)
                    ? s.fleet
                        .map((x, b) => vehicle(b) + " " + money(x.cost))
                        .join(" · ")
                    : /service|maintenance/.test(query)
                      ? maintenance.length + " vehicle alerts"
                      : "No matching report"}
          </p>
        </article>
      </>
    );
  return null;
}
