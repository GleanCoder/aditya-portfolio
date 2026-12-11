import { useState } from "react";
import { site } from "../data/site";

type Status = "idle" | "sending" | "sent" | "error";

export default function HireForm() {
  const [from, setFrom] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (data.get("_gotcha")) return; // honeypot: bots fill hidden fields, people don't
    setStatus("sending");
    setError("");
    try {
      const res = await fetch(site.formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ email: from.trim(), subject: subject.trim(), _subject: subject.trim() || "message from your portfolio", message: message.trim() }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.errors?.map((x: { message: string }) => x.message).join(", ") || "something went wrong");
      }
      setStatus("sent");
      setFrom(""); setSubject(""); setMessage("");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error && err.message !== "Failed to fetch" ? err.message : "couldn't reach the server");
    }
  };

  const row = "flex min-w-0 items-center gap-2 border-b border-line px-4 py-2 text-sm";
  const input = "flex-1 bg-transparent text-base text-fg outline-none placeholder:italic placeholder:text-muted/50 md:text-sm";

  if (status === "sent")
    return (
      <div id="hire" className="rounded-sm border border-line px-4 py-10 text-center text-sm">
        <p className="text-accent">✓ sent</p>
        <p className="mt-2 text-fg/80">thanks for reaching out. i'll get back to you soon.</p>
        <button onClick={() => setStatus("idle")} className="mt-4 text-xs text-fg/70 underline-offset-4 hover:text-accent hover:underline">send another</button>
      </div>
    );

  return (
    <form id="hire" action={site.formEndpoint} method="post" onSubmit={submit} className="rounded-sm border border-line">
      <div className={row}><span className="w-16 shrink-0 text-green">to:</span><span className="break-all text-xs text-fg sm:text-sm">{site.email}</span></div>
      <label className={row}><span className="w-16 shrink-0 text-xs text-green sm:text-sm">from:</span>
        <input name="email" type="email" required autoComplete="email" className={input} placeholder="you@example.com" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
      <label className={row}><span className="w-16 shrink-0 text-xs text-green sm:text-sm">subject:</span>
        <input name="subject" type="text" className={input} placeholder="What's this about?" value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
      <div className="flex flex-col gap-3 px-4 py-3">
      <label className="sr-only" htmlFor="hire-message">message</label>
      <textarea id="hire-message" name="message" required rows={4} className="block w-full resize-none bg-transparent text-base leading-relaxed text-fg outline-none placeholder:italic placeholder:text-muted/50 md:text-sm"
        placeholder="We found your profile and have an opportunity that matches your stack..." value={message} onChange={(e) => setMessage(e.target.value)} />
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="mt-1 flex items-center justify-between text-xs">
        <span className={status === "error" ? "min-h-4 text-red" : "min-h-4 text-transparent"} role="status">
          {status === "error" ? `${error} — you can also email ${site.email}` : "."}
        </span>
        <button type="submit" disabled={status === "sending"} className="cursor-pointer text-muted transition-colors duration-150 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40">
          {status === "sending" ? "sending…" : "send"}
        </button>
      </div>
      </div>
    </form>
  );
}
