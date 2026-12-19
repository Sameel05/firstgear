export const date = (n = 0) =>
  new Date(Date.now() + 19800000 + n * 86400000).toISOString().slice(0, 10);
export const courses = [
  "Two-Wheeler",
  "Car Learner",
  "Car + Licence",
  "Refresher",
];
export const team = [
  "Anjali Patil",
  "Rohan Shah",
  "Meera Rao",
  "Dev Joshi",
  "Sara Khan",
  "Amit Kale",
  "Asha Nair",
  "Raj Jain",
  "Isha More",
  "Kiran Das",
];
export const vehicle = (i) =>
  i >= 12 ? "Scooter " + (i - 11) : "Car " + (i + 1);
export function seed() {
  let people = [
    "Aarav Joshi",
    "Neha Rao",
    "Priya Singh",
    "Kabir Shah",
    "Anika Patil",
  ].map((name, i) => ({
    name,
    c: [2, 1, 0, 3, 2][i],
    fee: [10500, 7500, 3500, 700, 10500][i],
    count: [20, 20, 10, 1, 20][i],
    used: [12, 6, 4, 0, 10][i],
    paid: [5250, 7500, 3500, 700, 10500][i],
    ll: date(-50),
    stage: "Training",
    tests: [],
    ratings: i
      ? {}
      : { Steering: 4, Braking: 4, "Reverse parking": 2, "Hill starts": 3 },
    notes: [],
    parent: i ? "" : "Mira Joshi",
    consent: false,
  }));
  return {
    rev: 0,
    people,
    prices: [3500, 7500, 10500, 700],
    counts: [10, 20, 10 * 2, 1],
    minutes: [30, 45, 45, 60],
    extra: 450,
    cut: 3,
    open: 6,
    close: 20,
    leads: [],
    fleet: Array.from({ length: 18 }, (_, i) => ({
      service: date(i === 1 ? -2 : 70),
      insurance: date(i === 12 ? 7 : 95),
      off: false,
      cost: 0,
    })),
    leave: {},
    payments: people.map((p, i) => ({
      i,
      c: p.c,
      amount: p.paid,
      method: "UPI",
      date: date(-i),
    })),
    logs: [],
    wait: [],
    jobs: people.map((p, i) => ({
      i,
      d: date(1),
      h: 8 + i,
      t: i,
      v: [6, 2, 12, 4, 5][i],
      m: [45, 45, 30, 60, 45][i],
      kind: "Practical",
      status: "Booked",
    })),
  };
}
export function slot(s, i, d, h, kind, woman = false, pick = false, skip = -1) {
  let p = s.people[i],
    bike = p.c === 0,
    m = kind === "Trial" ? 30 : kind === "Practical" ? s.minutes[p.c] : 45;
  if (
    !d ||
    !Number.isInteger(h) ||
    h < s.open ||
    h + m / 60 > s.close ||
    !(
      Date.parse(d + "T" + String(h).padStart(2, "0") + ":00:00+05:30") >
      Date.now()
    )
  )
    return;
  let overlap = s.jobs.filter(
    (j, k) =>
      k !== skip &&
      j.d === d &&
      ["Booked", "Started", "Reassign"].includes(j.status) &&
      h * 60 - (pick ? 20 : 0) < j.h * 60 + j.m &&
      j.h * 60 - (j.pick ? 20 : 0) < h * 60 + m,
  );
  if (overlap.some((j) => j.i === i)) return;
  let t = team.findIndex(
    (_, k) =>
      (!woman || k % 2 === 0) &&
      h < 13 === k < 5 &&
      s.leave[k] !== d &&
      !overlap.some((j) => j.t === k),
  );
  let v =
    kind === "Simulator"
      ? -2
      : kind === "Theory"
        ? -1
        : s.fleet.findIndex(
            (f, k) =>
              !f.off && k >= 12 === bike && !overlap.some((j) => j.v === k),
          );
  if (
    t < 0 ||
    (v === -1 && kind !== "Theory") ||
    (v < 0 && overlap.some((j) => j.v === v))
  )
    return;
  return { i, d, h, t, v, m, kind, woman, pick, status: "Booked" };
}
export const left = (s, i) =>
  s.people[i].count -
  s.people[i].used -
  s.jobs.filter(
    (j) =>
      j.i === i &&
      j.kind === "Practical" &&
      ["Booked", "Started", "Reassign"].includes(j.status),
  ).length;
export function act(s, a) {
  let { op, i, k, d, h, kind, form: f = {} } = a,
    p = s.people[i],
    j = s.jobs[k],
    v = s.fleet[k];
  const check = (b, m = "This action is unavailable") => {
    if (!b) throw Error(m);
  };
  if (op === "reset") return seed();
  if (op === "lead") s.leads.push({ ...f, status: "New" });
  else if (op === "contact") s.leads[k].status = f.status;
  else if (op === "join") {
    check(f.name && f.phone && s.prices[f.c], "Check your details");
    let existing = s.people.findIndex((x) => x.phone === f.phone);
    check(
      existing < 0 || (existing === i && p.trial && kind !== "Trial"),
      "This number already has a record. Open the learner portal.",
    );
    let trial = kind === "Trial",
      fee = trial ? 0 : s.prices[f.c];
    let person = {
      ...f,
      c: +f.c,
      trial,
      fee,
      count: trial ? 0 : s.counts[f.c],
      paid: 0,
      used: 0,
      ratings: {},
      tests: [],
      notes: p?.notes || [],
      stage: trial ? "Trial" : "Documents pending",
    };
    if (existing < 0) {
      i = s.people.length;
      s.people.push(person);
    } else s.people[i] = person;
    if (trial) {
      let b = slot(s, i, d, h, kind, f.woman, f.pick);
      check(b, "No match. Try another time.");
      s.jobs.push(b);
    }
    s.leads
      .filter((x) => x.phone === f.phone)
      .forEach((x) => (x.status = trial ? "Trial" : "Enrolled"));
  } else if (op === "book" || op === "move" || op === "wait") {
    check(p && !p.trial && !p.paused, "Course paused or trial pending");
    if (op === "move") check(j.i === i && j.status === "Booked");
    if (kind === "Practical" && op !== "move")
      check(left(s, i) > 0, "No available credits");
    if (kind === "Simulator" && op !== "move")
      check(
        [1, 2].includes(p.c) &&
          s.jobs.filter(
            (x) =>
              x.i === i && x.kind === kind && !x.status.startsWith("Cancel"),
          ).length < 4,
        "No simulator credits",
      );
    let b = slot(s, i, d, h, kind, f.woman, f.pick, op === "move" ? k : -1);
    if (op === "wait") {
      check(!b, "Slot is free. Book it directly.");
      s.wait.push({ i, d, h, kind, ...f });
    } else {
      check(b, "Unavailable. Choose another time or join the waitlist.");
      if (op === "move") s.jobs[k] = b;
      else s.jobs.push(b);
      s.wait = s.wait.filter((x) => x.i !== i || x.d !== d || x.h !== h);
    }
  } else if (op === "cancel") {
    check(["Booked", "Reassign"].includes(j.status));
    let late =
      !a.school &&
      Date.parse(j.d + "T" + String(j.h).padStart(2, "0") + ":00:00+05:30") -
        Date.now() <
        s.cut * 3600000 &&
      j.kind === "Practical";
    j.status = late ? "Cancelled late" : "Cancelled";
    if (late) s.people[j.i].used++;
    s.wait
      .filter((x) => x.d === j.d && x.h === j.h)
      .forEach((x) =>
        s.people[x.i].notes.push(
          "A slot opened on " + x.d + " at " + x.h + ":00. Book to confirm.",
        ),
      );
  } else if (op === "off" || op === "leave") {
    if (op === "off") {
      v.off = !v.off;
      v.reason = v.off ? f.reason : "";
    } else s.leave[k] = d;
    s.jobs.forEach((x) => {
      if (
        x.status === "Booked" &&
        (op === "off" ? v.off && x.v === k : x.d === d && x.t === k)
      )
        x.status = "Reassign";
    });
  } else if (op === "recover") {
    check(j.status === "Reassign");
    let b = slot(s, j.i, j.d, j.h, j.kind, j.woman, j.pick, k);
    check(b, "No replacement available");
    s.jobs[k] = b;
    s.people[j.i].notes.push("New assignment for " + j.d + " · " + team[b.t]);
  } else if (op === "start") {
    check(j.status === "Booked");
    j.status = "Started";
    j.start = Date.now();
  } else if (op === "finish") {
    check(j.status === "Started");
    let x = s.people[j.i];
    j.status = "Completed";
    j.end = Date.now();
    j.feedback = f.feedback;
    if (j.kind === "Practical") x.used++;
    x.approval = f.approval;
    x.focus = f.focus;
    x.ratings[f.skill] = +f.rating;
    x.notes.push(f.skill + " " + f.rating + "/5 · " + f.feedback);
    if (x.consent)
      s.logs.unshift(
        "Simulated parent update for " +
          x.name +
          " · " +
          x.used +
          " lessons · " +
          f.feedback,
      );
  } else if (op === "pay" || op === "extra") {
    let amount = op === "extra" ? s.extra : +f.amount;
    if (op === "extra") {
      p.fee += amount;
      p.count++;
    }
    check(
      Number.isInteger(amount) && amount > 0 && amount <= p.fee - p.paid,
      "Check amount",
    );
    p.paid += amount;
    s.payments.push({
      i,
      c: p.c,
      amount,
      method: f.method,
      date: date(),
      extra: op === "extra",
    });
  } else if (op === "consent") {
    p.consent = !p.consent;
  } else if (op === "test") {
    (p.answers ??= [])[p.tests.length] = a.answers;
    p.tests.push(a.score);
  } else if (op === "rto") {
    if (f.testDate)
      check(
        f.ll &&
          Date.parse(f.testDate) - Date.parse(f.ll) >= 2592000000 &&
          f.testDate <= f.expiry,
        "Check the 30-day wait and licence validity",
      );
    if (f.stage === "Passed" || f.stage === "Failed") {
      (p.results ??= []).push(f.stage);
      p.notes.push(
        f.stage === "Passed"
          ? "Congratulations! Share your review and referral code FG-" +
              (1000 + i)
          : "Review weak skills and schedule remedial practice.",
      );
    }
    Object.assign(p, f);
  } else if (op === "service") {
    v.service = f.service;
    v.insurance = f.insurance;
    v.cost += Number(f.cost);
  } else if (op === "settings") {
    s.prices[k] = +f.price;
    s.minutes[k] = +f.minutes;
    s.counts[k] = +f.count;
    for (let key of ["extra", "open", "close", "cut"]) s[key] = +f[key];
    check(s.open < s.close);
  } else if (op === "pickup") {
    check(j.pick && j.status === "Booked");
    j.pickup = j.pickup === "On the way" ? "Arrived" : "On the way";
  } else if (op === "document") {
    (p.docs ??= {})[k] = f.status;
  } else if (op === "ticket") {
    (s.tickets ??= []).push({ ...f, i, day: date() });
  } else if (op === "resolve") {
    s.tickets[k].closed = true;
  } else if (op === "pause") {
    p.paused = !p.paused;
  } else if (op === "payroll") {
    (s.payroll ??= {})[k] = {
      rate: +f.rate,
      bonus: +f.bonus,
      status: f.status,
    };
  } else if (op === "incident") {
    (s.incidents ??= []).push({ ...f, paid: false });
  } else if (op === "fine") {
    s.incidents[k].paid = true;
  } else if (op === "sim") {
    if (f.event === "Insurance") s.fleet[3].insurance = date(2);
    if (f.event === "Service") s.fleet[4].service = date(-3);
    if (f.event === "Expiry") s.people[0].expiry = date(6);
    if (f.event === "Failed test") {
      s.people[0].stage = "Failed";
      s.people[0].notes.push("Book remedial training and request a retest.");
    }
    if (f.event === "Waitlist") {
      let b = s.jobs.find(
        (x) => x.i === 0 && x.status === "Booked" && x.kind === "Practical",
      );
      check(b, "Reset the demo to restore the original booking.");
      s.wait.push({ i: 1, d: b.d, h: b.h, kind: "Practical" });
      act(s, { op: "cancel", k: s.jobs.indexOf(b), school: true });
    }
    if (f.event === "Parent") {
      check(
        s.people[0].consent,
        "Enable Aarav’s parent updates under Learner → Profile.",
      );
      s.logs.unshift(
        "Simulated parent summary · Aarav · " +
          s.people[0].used +
          " lessons completed · " +
          s.people[0].notes.join(" "),
      );
    }
  } else throw Error("Unknown action");
  s.logs.unshift(date() + " · " + op + " · " + (s.people[i]?.name || "School"));
  return s;
}
