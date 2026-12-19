"use client";
import Extras from "./extras";
import { useState, useEffect } from "react";
import {
  MapPin,
  Menu,
  UserRound,
  CalendarDays,
  X,
  Sun,
  CarFront,
  Bike,
  KeyRound,
  BookOpen,
} from "lucide-react";
import { seed, slot, date, team, courses, vehicle, left } from "../lib/school";
const money = (n) => "₹" + n.toLocaleString("en-IN"),
  roles = ["Learner", "Instructor", "Admin"],
  tabs = [
    [
      "Overview",
      "Lessons",
      "Practice test",
      "Payments",
      "Licence",
      "Profile",
      "Passport",
      "Documents",
      "Support",
    ],
    ["Schedule", "Vehicles", "Availability", "Earnings", "Incidents"],
    [
      "Overview",
      "Enquiries",
      "Schedule",
      "Fleet",
      "Learners",
      "Financials",
      "Settings",
      "Activity",
      "Actions",
      "Payroll",
      "Documents",
      "Support",
      "Incidents",
      "Simulation",
    ],
  ];
const desc = [
  "Scooter training and a road-sign class.",
  "Home pickup, theory classes and four simulator sessions.",
  "All Car Learner benefits, RTO assistance and a car on test day.",
  "Individual coaching for existing licence holders.",
];
const questions = [
  ["What does an octagonal red sign mean?", "Stop", "No parking", "Give way"],
  [
    "Which road users have priority at a zebra crossing?",
    "Cars",
    "Pedestrians",
    "Motorcycles",
  ],
  [
    "What should you check before changing lanes?",
    "Fuel gauge",
    "Odometer",
    "Mirrors and blind spots",
  ],
];
function Logo() {
  return (
    <a className="logo" href="#">
      <svg
        width="35"
        height="35"
        viewBox="0 0 40 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      >
        <circle cx="20" cy="20" r="17" />
        <circle cx="20" cy="20" r="4" />
        <path d="M4 16Q20 11 36 16M4 18Q16 19 18 36M36 18Q24 19 22 36" />
      </svg>
      FirstGear
    </a>
  );
}
export default function Page() {
  const [s, S] = useState(null),
    [r, R] = useState(-1),
    [tab, T] = useState("Overview"),
    [modal, M] = useState(""),
    [c, C] = useState(1),
    [i, I] = useState(0),
    [k, K] = useState(0),
    [menu, U] = useState(false),
    [error, E] = useState(""),
    [notice, N] = useState(""),
    [busy, B] = useState(false),
    [day, D] = useState(date(1)),
    [woman, W] = useState(false),
    [pick, P] = useState(false),
    [kind, H] = useState("Practical"),
    [query, Q] = useState(""),
    [from, F] = useState(""),
    [to, Z] = useState("");
  useEffect(() => {
    let fetchData = () =>
      fetch("/api/school")
        .then((x) => x.json())
        .then((x) => S((old) => (old && old.rev > x.rev ? old : x)))
        .catch(() => E("Could not load records. Please refresh."));
    fetchData();
    let t = setInterval(fetchData, 10000);
    return () => clearInterval(t);
  }, []);
  const [user, setUser] = useState(null);
  useEffect(() => {
    let q = new URLSearchParams(location.search);
    fetch("/api/auth")
      .then((a) => a.json())
      .then(({ user }) => {
        setUser(user);
        if (q.has("demo")) open("Portals");
        else if (user && q.has("portal")) open("Welcome");
      });
  }, []);
  async function logout() {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op: "logout" }),
    });
    location.href = "/";
  }
  const [kStaff, setStaff] = useState(0);
  let data = s || seed(),
    p = data.people[i] || data.people[0],
    j = data.jobs[k],
    v = data.fleet[k],
    jobs = data.jobs.filter((x) => x.i === i),
    tr = modal === "Free trial",
    join = modal === "Enrol",
    book = modal === "Book lesson" || modal === "Move lesson",
    pay = modal === "Pay balance" || modal === "Extra lesson";
  function go(a) {
    R(a);
    T(tabs[a]?.[0] || "Overview");
    M("");
    U(false);
    Q("");
    scrollTo(0, 0);
  }
  function open(m, n = 0) {
    M(m);
    K(n);
    E("");
    U(false);
    D(date(1));
    W(book ? woman : false);
    P(false);
    H(m === "Move lesson" ? data.jobs[n].kind : "Practical");
  }
  function flash(t) {
    N(t);
    setTimeout(() => N(""), 3500);
  }
  async function save(op, opts = {}, msg = "Saved in demo") {
    if (!s || busy) return;
    B(true);
    E("");
    try {
      let x = await (
        await fetch("/api/school", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rev: s.rev, op, i, k, ...opts }),
        })
      ).json();
      if (x.error) {
        E(x.error);
        return;
      }
      S(x);
      M("");
      flash(msg);
      if (op === "join") {
        I(x.people.findIndex((a) => a.phone === opts.form.phone));
        go(0);
      }
      if (op === "reset") I(0);
    } catch {
      E("Unable to save. Try again.");
    } finally {
      B(false);
    }
  }
  const field = (
    name,
    label,
    type = "text",
    value = "",
    required = true,
    extra = {},
  ) => (
    <label>
      {label}
      <input
        {...extra}
        name={name}
        type={type}
        defaultValue={value}
        required={required}
      />
    </label>
  );
  const choice = (name, title, list, value) => (
    <label>
      {title}
      <select name={name} defaultValue={value}>
        {list.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
  const check = (text, value, fn) => (
    <label className="check">
      <input
        type="checkbox"
        checked={value}
        onChange={(e) => fn(e.target.checked)}
      />
      {text}
    </label>
  );
  const courseSelect = (
    <label>
      Course
      <select value={c} onChange={(e) => C(+e.target.value)}>
        {courses.map((a, b) => (
          <option key={a} value={b}>
            {a} · {money(data.prices[b])}
          </option>
        ))}
      </select>
    </label>
  );
  const progress = Object.entries(p.ratings).map(([skill, z]) => (
    <div key={skill}>
      {skill} · {z}/5
      <progress max="5" value={z} />
    </div>
  ));
  const payments = data.payments.filter(
    (x) =>
      (r !== 0 || x.i === i) &&
      (!from || x.date >= from) &&
      (!to || x.date <= to),
  );
  const revenue = (
    <article>
      <h3>Collections by course</h3>
      {courses.map((a, b) => {
        let sum = payments
          .filter((x) => x.c === b)
          .reduce((t, x) => t + x.amount, 0);
        return (
          <div key={a}>
            {a} · {money(sum)}
            <progress
              value={sum}
              max={payments.reduce((t, x) => t + x.amount, 0) || 1}
            />
          </div>
        );
      })}
    </article>
  );
  const alerts = data.fleet.map((x, b) =>
    x.off || x.service <= date(30) || x.insurance <= date(30) ? (
      <div className="line" key={b}>
        <b>{vehicle(b)}</b>
        {x.off
          ? x.reason
          : x.service <= date(30)
            ? "Service · " + x.service
            : "Insurance · " + x.insurance}
        <button onClick={() => open("Service", b)}>Review</button>
      </div>
    ) : null,
  );
  const schedule = data.jobs.map((x, b) => {
    if ((r === 0 && x.i !== i) || (r === 1 && x.t !== kStaff)) return null;
    return (
      <article key={b}>
        <small>
          {x.kind} · {x.status}
        </small>
        <h3>
          {x.d} · {x.h}:00
        </h3>
        {data.people[x.i].name} · {team[x.t]} ·{" "}
        {x.v >= 0 ? vehicle(x.v) : x.kind} · {x.m} min{" "}
        {x.pick && " · Pickup " + (data.people[x.i].address || "requested")}
        <p>{x.feedback}</p>
        {x.pick && (
          <p>
            Pickup · {x.pickup || "Requested"}
            {r === 1 && x.status === "Booked" && (
              <button onClick={() => save("pickup", { k: b })}>
                {x.pickup === "On the way" ? "Confirm arrival" : "Start pickup"}
              </button>
            )}
          </p>
        )}
        {r === 1 && (
          <details>
            <summary>Training history</summary>
            {data.people[x.i].notes.join(" · ") || "First assessment pending"}
          </details>
        )}
        <div className="actions">
          {x.status === "Booked" && r === 0 && x.kind !== "Trial" && (
            <button onClick={() => open("Move lesson", b)}>Reschedule</button>
          )}
          {["Booked", "Reassign"].includes(x.status) && r !== 1 && (
            <button onClick={() => open("Cancel lesson", b)}>Cancel</button>
          )}
          {x.status === "Reassign" && r === 2 && (
            <button onClick={() => save("recover", { k: b })}>
              Assign replacement
            </button>
          )}
          {r === 1 && x.status === "Booked" && (
            <button onClick={() => open("Safety check", b)}>
              Start session
            </button>
          )}
          {r === 1 && x.status === "Started" && (
            <button onClick={() => open("Assessment", b)}>
              Finish & assess
            </button>
          )}
        </div>
      </article>
    );
  });
  function submit(e) {
    e.preventDefault();
    let form = Object.fromEntries(new FormData(e.currentTarget)),
      h = Number(form.time),
      opts = { form, h, d: day, kind };
    if (tr || join)
      return save(
        "join",
        {
          ...opts,
          i: r === 0 ? i : -1,
          kind: tr ? "Trial" : "Direct",
          form: { ...form, woman, pick, c, consent: !!form.consent },
        },
        tr ? "Free trial booked" : "Enrolment saved",
      );
    if (book)
      return save(
        form.time.startsWith("W")
          ? "wait"
          : modal === "Move lesson"
            ? "move"
            : "book",
        { ...opts, h: +form.time.replace("W", ""), form: { woman, pick } },
        form.time.startsWith("W") ? "Added to waitlist" : "Booking saved",
      );
    if (modal === "Practice results") return;
    if (modal === "Mock test") {
      let score = questions.filter((_, b) => +form[b] === b).length;
      return save("test", { score, answers: form }, score + " of 3 correct");
    }
    save(
      {
        "Contact us": "lead",
        Service: "service",
        Assessment: "finish",
        "Safety check": "start",
        "Report breakdown": "off",
        "Pay balance": "pay",
        "Extra lesson": "extra",
        "Update licence": "rto",
        "Edit course": "settings",
        "Cancel lesson": "cancel",
        "Report absence": "leave",
        "Reset demo": "reset",
      }[modal],
      {
        ...opts,
        school: r === 2,
        ...(modal === "Report absence" ? { k: kStaff } : {}),
      },
    );
  }
  return (
    <>
      <header>
        <span onClick={() => go(-1)}>
          <Logo />
        </span>
        {r < 0 ? (
          <>
            <nav className={menu ? "show" : ""} onClick={() => U(false)}>
              <a href="#" className="active">
                Home
              </a>
              <a href="#courses">Courses</a>
              <a href="#about">About us</a>
              <a href="#faq">FAQ</a>
              <button className="link" onClick={() => open("Portals")}>
                Portals
              </button>
              <button className="link" onClick={() => open("Contact us")}>
                Contact
              </button>
            </nav>
            <div className="login">
              {user ? (
                <>
                  <a href="#" onClick={logout}>
                    Sign out
                  </a>
                </>
              ) : (
                <>
                  <a href="/login">Log in</a>
                  <a className="btn" href="/signup">
                    Sign up
                  </a>
                </>
              )}
            </div>
            <button className="hamb" onClick={() => U(!menu)}>
              <Menu />
            </button>
          </>
        ) : (
          <>
            <button className="link" onClick={() => open("Portals")}>
              {roles[r]} · Switch
            </button>
            <button onClick={() => go(-1)}>Home</button>
          </>
        )}
      </header>
      {r < 0 ? (
        <main>
          <section className="hero">
            <small>
              <MapPin size={15} /> Pune, India
            </small>
            <h1>
              Learn to drive
              <br />
              with <em>confidence.</em>
            </h1>
            <p>Personalised car and two-wheeler lessons in Pune.</p>
            <div className="actions">
              <button onClick={() => open("Free trial")}>
                <CalendarDays size={17} />
                Book a free trial
              </button>
              <a className="btn" href="#courses">
                Explore courses
              </a>
            </div>
          </section>
          <section id="courses">
            <small>◆ &nbsp; Our courses</small>
            <h2>Choose your course</h2>
            <div className="grid">
              {courses.map((x, b) => {
                let Icon = [Bike, CarFront, BookOpen, KeyRound][b];
                return (
                  <article key={x}>
                    <Icon size={32} />
                    <h3>{x}</h3>
                    <b>
                      {money(data.prices[b])}
                      {b === 3 ? " / lesson" : ""}
                    </b>
                    <p>
                      {data.counts[b]} × {data.minutes[b]} minutes · {desc[b]}
                    </p>
                    <button
                      onClick={() => {
                        C(b);
                        open("Get started");
                      }}
                    >
                      Select course
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
          <section id="about">
            <small>◆ &nbsp; About us</small>
            <h2>Driving school in Pune</h2>
            <p>
              Our ten instructors teach in 12 dual-control cars and on six
              scooters. Choose a morning or evening lesson and request a woman
              instructor when you book.
            </p>
            <button onClick={() => open("Our instructors")}>
              Meet the team
            </button>
          </section>
          <section id="faq">
            <h2>Common questions</h2>
            {[
              [
                "Is the trial free?",
                "Yes. One trial per learner, with no payment or lesson credit required.",
              ],
              [
                "Can I enrol directly?",
                "Yes. Select your course and choose direct enrolment.",
              ],
              [
                "When can I drive?",
                data.open +
                  ":00 to " +
                  data.close +
                  ":00, subject to availability.",
              ],
              [
                "Can I cancel?",
                "Cancel at least " +
                  data.cut +
                  " hours in advance to keep your credit.",
              ],
              [
                "Is pickup available?",
                "Home pickup is included with both car courses.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </section>
          <footer>
            <Logo />
            <a className="back" href="/stack">
              Tech stack
            </a>
            <button onClick={() => open("Contact us")}>Contact us</button>
          </footer>
        </main>
      ) : (
        <section className="portal">
          <small>FirstGear OS · Private demo · Use fictional data only</small>
          <div className="actions">
            {tabs[r].map((a) => (
              <button
                key={a}
                className={tab === a ? "" : "light"}
                onClick={() => {
                  T(a);
                  Q("");
                }}
              >
                {a}
              </button>
            ))}
          </div>
          {r === 0 && (
            <select value={i} onChange={(e) => I(+e.target.value)}>
              {data.people.map((x, b) => (
                <option key={b} value={b}>
                  {x.name}
                </option>
              ))}
            </select>
          )}
          {r === 1 && (
            <select value={kStaff} onChange={(e) => setStaff(+e.target.value)}>
              {team.map((a, b) => (
                <option key={a} value={b}>
                  {a}
                </option>
              ))}
            </select>
          )}
          <h2>{tab}</h2>
          <Extras
            {...{
              data,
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
            }}
          />
          {r === 0 && (
            <>
              {tab === "Overview" && (
                <>
                  <h3>
                    {courses[p.c]} · {p.stage}
                  </h3>
                  <div className="actions">
                    {p.trial ? (
                      <button
                        onClick={() => {
                          C(p.c);
                          open("Enrol");
                        }}
                      >
                        Convert to enrolment
                      </button>
                    ) : (
                      <button onClick={() => open("Book lesson")}>
                        Book lesson
                      </button>
                    )}
                    <button onClick={() => T("Payments")}>
                      Balance {money(p.fee - p.paid)}
                    </button>
                  </div>
                  <div className="grid">
                    <article>
                      <h3>
                        {p.used} of {p.count} used
                      </h3>
                      {left(data, data.people[i] ? i : 0)} available ·{" "}
                      {p.count - p.used - left(data, i)} reserved
                      <progress value={p.used} max={p.count || 1} />
                    </article>
                    <article>
                      <h3>Skills</h3>
                      {progress.length ? progress : "Awaiting assessment"}
                    </article>
                  </div>
                  <h3>Updates</h3>
                  {p.notes.map((x, b) => (
                    <p key={b}>{x}</p>
                  ))}
                  {schedule}
                </>
              )}
              {tab === "Lessons" && (
                <>
                  {!p.trial && (
                    <div className="actions">
                      <button onClick={() => open("Book lesson")}>
                        Book lesson
                      </button>
                      <button onClick={() => open("Extra lesson")}>
                        Buy extra lesson
                      </button>
                    </div>
                  )}
                  {schedule}
                  {data.wait
                    .filter((x) => x.i === i)
                    .map((x, b) => (
                      <p key={b}>
                        Waitlist · {x.d} at {x.h}:00
                      </p>
                    ))}
                </>
              )}
              {tab === "Practice test" && (
                <>
                  <button onClick={() => open("Mock test")}>
                    Start mock test
                  </button>
                  {p.tests.map((x, b) => (
                    <article key={b}>
                      Attempt {b + 1} · {x}/3 correct
                      {p.answers?.[b] &&
                        questions.map(([q, ...ans], z) => (
                          <p key={q}>
                            {+p.answers[b][z] === z ? "Correct" : "Review"} ·{" "}
                            {q} {ans[z]}
                          </p>
                        ))}
                    </article>
                  ))}
                </>
              )}
              {tab === "Profile" && (
                <article>
                  <h3>{p.name}</h3>
                  {p.phone} {p.email}
                  <p>Guardian · {p.parent || "None listed"}</p>
                  {p.parent && (
                    <button onClick={() => save("consent")}>
                      {p.consent ? "Disable" : "Enable"} simulated parent
                      updates
                    </button>
                  )}
                </article>
              )}
              {tab === "Licence" && (
                <article>
                  <h3>{p.stage}</h3>LL issued · {p.ll || "Pending"}
                  <p>Expiry · {p.expiry || "Pending"}</p>RTO appointment ·{" "}
                  {p.testDate || "Pending"}
                </article>
              )}
              {tab === "Payments" && (
                <>
                  <p>
                    Course fees {money(p.fee)} · Paid {money(p.paid)} · Due{" "}
                    {money(p.fee - p.paid)}
                  </p>
                  {p.paid < p.fee && (
                    <button onClick={() => open("Pay balance")}>
                      Pay balance
                    </button>
                  )}
                </>
              )}
            </>
          )}
          {tab === "Schedule" && (
            <>
              {r === 1 && (
                <p>
                  Shift {kStaff < 5 ? "Morning" : "Evening"} ·{" "}
                  {data.jobs
                    .filter((x) => x.t === kStaff && x.end)
                    .reduce(
                      (a, x) => a + Math.round((x.end - x.start) / 60000),
                      0,
                    )}{" "}
                  teaching minutes
                </p>
              )}
              {schedule.some(Boolean) ? schedule : "No scheduled lessons"}
            </>
          )}
          {tab === "Availability" && (
            <>
              <p>Absence · {data.leave[kStaff] || "None"}</p>
              <button onClick={() => open("Report absence")}>
                Report absence
              </button>
            </>
          )}
          {r === 2 && tab === "Overview" && (
            <>
              <div className="grid">
                <article>
                  <h3>{data.people.length} learners</h3>
                  {data.jobs.filter((x) => x.status === "Reassign").length}{" "}
                  lessons awaiting reassignment
                  <p>
                    {money(data.people.reduce((a, x) => a + x.fee - x.paid, 0))}{" "}
                    outstanding
                  </p>
                </article>
                {revenue}
              </div>
              <h3>Maintenance notifications</h3>
              {alerts}
            </>
          )}
          {["Fleet", "Vehicles"].includes(tab) &&
            data.fleet.map((x, b) => (
              <div className="line" key={b}>
                <b>{vehicle(b)}</b>
                {x.off ? "Unavailable" : "Available"} · Service {x.service} ·
                Insurance {x.insurance}
                {r === 2 && (
                  <button onClick={() => open("Service", b)}>Service</button>
                )}
                {!x.off ? (
                  <button onClick={() => open("Report breakdown", b)}>
                    Report breakdown
                  </button>
                ) : (
                  r === 2 && (
                    <button onClick={() => save("off", { k: b })}>
                      Clear for service
                    </button>
                  )
                )}
              </div>
            ))}
          {tab === "Learners" && (
            <>
              <input
                placeholder="Search learners"
                onChange={(e) => Q(e.target.value)}
              />
              {data.people.map(
                (x, b) =>
                  x.name.toLowerCase().includes(query.toLowerCase()) && (
                    <div className="line" key={b}>
                      <b>{x.name}</b>
                      {courses[x.c]} · {x.stage} · Due {money(x.fee - x.paid)}
                      <button
                        onClick={() => {
                          I(b);
                          open("Update licence");
                        }}
                      >
                        RTO
                      </button>
                      {x.fee > x.paid && (
                        <button
                          onClick={() => {
                            I(b);
                            open("Pay balance");
                          }}
                        >
                          Record payment
                        </button>
                      )}
                    </div>
                  ),
              )}
            </>
          )}
          {tab === "Enquiries" && (
            <button onClick={() => open("Contact us")}>Add enquiry</button>
          )}
          {tab === "Enquiries" &&
            (data.leads.length
              ? data.leads.map((x, b) => (
                  <article key={b}>
                    {x.name} · {x.phone} · {x.source} · {x.message} · Follow up{" "}
                    {x.follow}
                    <select
                      value={x.status}
                      onChange={(e) =>
                        save("contact", {
                          k: b,
                          form: { status: e.target.value },
                        })
                      }
                    >
                      {["New", "Contacted", "Trial", "Enrolled", "Lost"].map(
                        (a) => (
                          <option key={a}>{a}</option>
                        ),
                      )}
                    </select>
                  </article>
                ))
              : "No enquiries yet")}
          {tab === "Financials" && (
            <>
              {field("from", "From", "date", "", false, {
                onChange: (e) => F(e.target.value),
              })}
              {field("to", "To", "date", "", false, {
                onChange: (e) => Z(e.target.value),
              })}
              {revenue}
              <a
                className="btn"
                download="collections.csv"
                href={
                  "data:text/csv;charset=utf-8," +
                  encodeURIComponent(
                    "Date,Course,INR\n" +
                      payments
                        .map((x) => [x.date, courses[x.c], x.amount].join(","))
                        .join("\n"),
                  )
                }
              >
                Export CSV
              </a>
            </>
          )}
          {["Payments", "Financials"].includes(tab) &&
            payments.map((x, b) => (
              <div className="line" key={b}>
                {x.date} · {data.people[x.i].name} · {x.method} ·{" "}
                {money(x.amount)}
                <button onClick={() => window.print()}>Print statement</button>
              </div>
            ))}
          {tab === "Settings" && (
            <>
              {courses.map((a, b) => (
                <div className="line" key={a}>
                  {a} · {money(data.prices[b])}
                  <button onClick={() => open("Edit course", b)}>Edit</button>
                </div>
              ))}
              <button onClick={() => open("Reset demo")}>Reset demo</button>
            </>
          )}
          {tab === "Activity" && data.logs.map((x, b) => <p key={b}>{x}</p>)}
        </section>
      )}
      {modal && (
        <div className="overlay" onClick={() => M("")}>
          <form
            key={modal}
            role="dialog"
            onClick={(e) => e.stopPropagation()}
            onSubmit={submit}
          >
            <button
              type="button"
              className="close"
              aria-label="Close"
              onClick={() => M("")}
            >
              <X />
            </button>
            <small>FirstGear · Demo</small>
            <h3>{modal}</h3>
            {modal === "Welcome" ? (
              <>
                <p>Welcome, {user?.name}. Your practice workspace is ready.</p>
                <button type="button" onClick={() => open("Free trial")}>
                  Book free trial
                </button>
                <button type="button" onClick={() => open("Enrol")}>
                  Enrol directly
                </button>
                <button type="button" onClick={() => open("Portals")}>
                  Open demo portals
                </button>
              </>
            ) : modal === "Portals" ? (
              <>
                <p>
                  Preview a role with shared sample records. No sign-in
                  required.
                </p>
                {roles.map((a, b) => (
                  <button key={a} type="button" onClick={() => go(b)}>
                    {a} portal
                  </button>
                ))}
              </>
            ) : modal === "Our instructors" ? (
              team.map((a, b) => (
                <p key={a}>
                  {a} · {b < 5 ? "Morning" : "Evening"} shift
                </p>
              ))
            ) : modal === "Get started" ? (
              <>
                {courseSelect}
                <p>{desc[c]}</p>
                <button type="button" onClick={() => open("Free trial")}>
                  Take a free trial
                </button>
                <button type="button" onClick={() => open("Enrol")}>
                  Skip trial and enrol
                </button>
              </>
            ) : (
              <>
                {(tr || join || modal === "Contact us") && (
                  <>
                    <p>
                      Use fictional details. This private demo saves entries
                      without sending messages.
                    </p>
                    {(tr || join) && courseSelect}
                    {field(
                      "name",
                      "Full name",
                      "text",
                      r === 0 ? p.name : user?.name || "",
                    )}
                    {field(
                      "phone",
                      "Mobile number",
                      "tel",
                      r === 0 ? p.phone : user?.phone || "",
                      true,
                      { pattern: "[0-9]{10}", placeholder: "10 digits" },
                    )}
                  </>
                )}
                {modal === "Contact us" && (
                  <>
                    {choice("source", "Source", [
                      "Website",
                      "Walk-in",
                      "WhatsApp",
                      "Phone",
                      "Referral",
                      "Social media",
                    ])}
                    {field("message", "Your enquiry")}
                    {field("follow", "Follow-up date", "date", date(1))}
                  </>
                )}
                {join && (
                  <>
                    {field("email", "Email", "email", user?.email || "")}
                    {field("dob", "Date of birth", "date")}
                    {field("emergency", "Emergency contact", "tel")}
                    {field("experience", "Previous driving experience")}
                    {field("parent", "Guardian name", "text", "", false)}
                    {field("relationship", "Relationship", "text", "", false)}
                    {field("parentPhone", "Guardian phone", "tel", "", false)}
                    <label className="check">
                      <input name="consent" type="checkbox" />I authorise
                      FirstGear Driving School to send my driving progress,
                      attendance and important course updates to the parent or
                      guardian listed above.
                    </label>
                    {field("referral", "Referral code", "text", "", false)}
                    {choice("plan", "Payment plan", [
                      "Full payment",
                      "Two instalments",
                    ])}
                    {field("signature", "Type your name to sign")}
                  </>
                )}
                {modal === "Book lesson" && (
                  <label>
                    Session
                    <select value={kind} onChange={(e) => H(e.target.value)}>
                      {["Practical", "Theory", "Simulator"].map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </label>
                )}
                {(tr || join || book) && (
                  <>
                    {check("Request a woman instructor", woman, W)}
                    {check("Request home pickup", pick, P)}
                    {(pick || join) && field("address", "Address")}
                  </>
                )}
                {(tr || book || modal === "Report absence") && (
                  <label>
                    Date
                    <input
                      required
                      type="date"
                      min={date()}
                      value={day}
                      onChange={(e) => D(e.target.value)}
                    />
                  </label>
                )}
                {(book || tr) && (
                  <label>
                    Time · IST
                    <select required name="time">
                      {Array.from(
                        { length: data.close - data.open },
                        (_, b) => b + data.open,
                      ).map((h) => {
                        let free = slot(
                          tr
                            ? { ...data, people: [...data.people, { c }] }
                            : data,
                          tr ? data.people.length : i,
                          day,
                          h,
                          tr ? "Trial" : kind,
                          woman,
                          pick,
                          modal === "Move lesson" ? k : -1,
                        );
                        return (
                          <option
                            key={h}
                            disabled={!free && modal !== "Book lesson"}
                            value={free ? h : "W" + h}
                          >
                            {h}:00 ·{" "}
                            {free
                              ? team[free.t]
                              : modal === "Book lesson"
                                ? "Join waitlist"
                                : "Unavailable"}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                )}
                {pay && (
                  <>
                    <p>Simulation only. No money will be transferred.</p>
                    {modal === "Pay balance"
                      ? field(
                          "amount",
                          "Amount in ₹",
                          "number",
                          p.fee - p.paid,
                          true,
                          { max: p.fee - p.paid, min: 1 },
                        )
                      : money(data.extra)}
                    {choice(
                      "method",
                      "Payment method",
                      r === 2 ? ["Cash", "Card", "UPI"] : ["UPI", "Card"],
                    )}
                  </>
                )}
                {modal === "Mock test" &&
                  questions.map(([q, ...answers], b) => (
                    <label key={q}>
                      {q}
                      <select required name={b}>
                        <option value="">Select</option>
                        {answers.map((a, z) => (
                          <option key={a} value={z}>
                            {a}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                {modal === "Safety check" &&
                  [
                    "Tyres and brakes",
                    "Mirrors and lights",
                    "Fuel and warning lights",
                    "Vehicle condition",
                    "Attendance verified",
                  ].map((a) => (
                    <label key={a} className="check">
                      <input type="checkbox" required />
                      {a}
                    </label>
                  ))}
                {modal === "Assessment" && (
                  <>
                    {field("focus", "Next practice focus")}
                    {choice("approval", "Practical readiness", [
                      "Needs practice",
                      "Approved for test",
                    ])}
                    {choice("skill", "Skill", [
                      "Steering",
                      "Braking",
                      "Hill starts",
                      "Reverse parking",
                      "Balance",
                      "Road awareness",
                    ])}
                    {choice("rating", "Rating", [1, 2, 3, 4, 5])}
                    {field("feedback", "Feedback and next steps")}
                  </>
                )}
                {modal === "Report breakdown" &&
                  field("reason", "Describe issue · vehicle will be blocked")}
                {modal === "Service" && (
                  <>
                    {vehicle(k)} · Costs {money(v.cost)}
                    {field("service", "Next service", "date", v.service)}
                    {field(
                      "insurance",
                      "Insurance expiry",
                      "date",
                      v.insurance,
                    )}
                    {field("cost", "Add expense in ₹", "number", 0, true, {
                      min: 0,
                    })}
                  </>
                )}
                {modal === "Update licence" && (
                  <>
                    {choice(
                      "stage",
                      "Status",
                      [
                        "Documents pending",
                        "LL application",
                        "LL test",
                        "Training",
                        "Test scheduled",
                        "Failed",
                        "Passed",
                        "Licence received",
                      ],
                      p.stage,
                    )}
                    {field("ll", "LL issued", "date", p.ll, false)}
                    {field("expiry", "Expiry", "date", p.expiry, false)}
                    {field(
                      "testDate",
                      "Practical test",
                      "date",
                      p.testDate,
                      false,
                    )}
                  </>
                )}
                {modal === "Edit course" && (
                  <>
                    {courses[k]}
                    {[
                      ["price", data.prices[k]],
                      ["minutes", data.minutes[k]],
                      ["count", data.counts[k]],
                      ["extra", data.extra],
                      ["cut", data.cut],
                      ["open", data.open],
                      ["close", data.close],
                    ].map(([n, x]) => (
                      <div key={n}>
                        {field(
                          n,
                          {
                            cut: "Cancellation threshold (hours)",
                            extra: "Extra lesson price",
                            open: "Opening hour",
                            close: "Closing hour",
                          }[n] || n,
                          "number",
                          x,
                          true,
                          {
                            min: 1,
                            max:
                              n === "minutes"
                                ? 60
                                : ["open", "close"].includes(n)
                                  ? 23
                                  : 99999,
                          },
                        )}
                      </div>
                    ))}
                  </>
                )}
                {modal === "Reset demo" &&
                  "Replace all changes with the initial demo data?"}
                {modal === "Cancel lesson" &&
                  (r === 0
                    ? "Cancelling less than " +
                      data.cut +
                      " hours before a practical lesson uses a credit."
                    : "Cancel this session and release the credit?")}
                <button disabled={!s || busy}>
                  {busy
                    ? "Saving…"
                    : tr
                      ? "Confirm free trial"
                      : join
                        ? "Save enrolment"
                        : pay
                          ? "Simulate payment"
                          : modal === "Contact us"
                            ? "Save enquiry"
                            : "Confirm"}
                </button>
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </form>
        </div>
      )}
      {(notice || (error && !modal)) && (
        <div className="toast" role="status">
          {notice || error}
        </div>
      )}
    </>
  );
}
