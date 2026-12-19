"use client";
import { useState, useEffect } from "react";
export default function Auth({ mode }) {
  const [error, E] = useState(""),
    [pending, B] = useState(false),
    [step, S] = useState(mode),
    [ticket, A] = useState(null),
    [seconds, T] = useState(0),
    [mail, L] = useState(false);
  useEffect(() => {
    fetch("/api/auth")
      .then((x) => x.json())
      .then((x) => L(x.mail));
    if (mode === "verify") {
      let a = JSON.parse(sessionStorage.getItem("challenge") || "null");
      A(a);
      if (a) {
        let tick = () =>
          T(Math.max(0, Math.ceil((a.expires - Date.now()) / 1000)));
        tick();
        let h = setInterval(tick, 1000);
        return () => clearInterval(h);
      }
    }
  }, []);
  const signup = step === "signup",
    verify = step === "verify",
    reset = step === "reset";
  async function submit(e) {
    e.preventDefault();
    E("");
    B(true);
    try {
      let body = Object.fromEntries(new FormData(e.currentTarget));
      let x = await (
        await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...body,
            op: step,
            ...(verify ? { email: ticket.email, nonce: ticket.nonce } : {}),
          }),
        })
      ).json();
      if (x.error) {
        E(x.error);
        return;
      }
      if (verify) {
        sessionStorage.removeItem("challenge");
        location.href = "/?portal=learner";
      } else {
        sessionStorage.setItem("challenge", JSON.stringify({ ...x, step }));
        location.href = "/verify";
      }
    } catch {
      E("Connection interrupted. Please try again.");
    } finally {
      B(false);
    }
  }
  return (
    <main className="auth">
      <aside>
        <a href="/" className="logo">
          FirstGear
        </a>
        <h1>
          Every journey
          <br />
          starts <em>here.</em>
        </h1>
      </aside>
      <section>
        <form key={step} onSubmit={submit}>
          <a href="/" className="back">
            FirstGear / Home
          </a>
          <h2>
            {signup
              ? "Create account"
              : verify
                ? "Check your code"
                : reset
                  ? "Reset password"
                  : "Welcome back"}
          </h2>
          {verify ? (
            ticket ? (
              <>
                <p>
                  {ticket.preview
                    ? "Demo verification for "
                    : "Check your inbox at "}
                  {ticket.email}
                </p>
                {ticket.preview && (
                  <div className="otp">
                    Demo OTP <strong>{ticket.preview}</strong>
                    <br />
                    Email delivery is off.
                  </div>
                )}
                <label>
                  Six-digit code
                  <input
                    autoComplete="one-time-code"
                    type="text"
                    name="code"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    autoFocus
                  />
                </label>
                <p>
                  Expires in {Math.floor(seconds / 60)}:
                  {String(seconds % 60).padStart(2, "0")} · 5 attempts
                </p>
                <a href={ticket.step === "signup" ? "/signup" : "/login"}>
                  Start again for a new code
                </a>
              </>
            ) : (
              <a href="/login">Sign in to request a code</a>
            )
          ) : (
            <>
              <p>
                Private hackathon workspace. Use sample information and a unique
                demo password.
              </p>
              {signup && (
                <>
                  <label>
                    Full name
                    <input name="name" required maxLength={70} />
                  </label>
                  <label>
                    Mobile number
                    <input
                      type="tel"
                      name="phone"
                      pattern="[0-9]{10}"
                      placeholder="10 digits"
                      required
                    />
                  </label>
                </>
              )}
              <label>
                Email address
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                />
              </label>
              <label>
                {reset ? "New password" : "Password"}
                <input
                  name="password"
                  autoComplete={
                    signup || reset ? "new-password" : "current-password"
                  }
                  type="password"
                  minLength={8}
                  maxLength={128}
                  placeholder="At least 8 characters"
                  required
                />
              </label>
              {mail && step === "login" && (
                <a href="#reset" onClick={() => S("reset")}>
                  Forgot password?
                </a>
              )}
            </>
          )}
          {error && <p role="alert">{error}</p>}
          {(!verify || ticket) && (
            <button disabled={pending || (verify && !seconds)}>
              {pending
                ? "Please wait…"
                : verify
                  ? "Verify and continue"
                  : signup
                    ? "Create account"
                    : reset
                      ? "Send recovery code"
                      : "Sign in"}
            </button>
          )}
          <p>
            {signup ? "Already registered? " : "New to FirstGear? "}
            <a href={signup ? "/login" : "/signup"}>
              {signup ? "Sign in" : "Sign up"}
            </a>
          </p>
          <a href="/?demo=1">Explore the three demo portals</a>
        </form>
      </section>
    </main>
  );
}
