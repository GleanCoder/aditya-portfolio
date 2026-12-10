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

  const row = "flex items-center gap-4 border-b border-line px-4 py-2.5 text-sm";
  const input = "flex-1 bg-transparent text-fg outline-none placeholder:text-fg/40";

  if (status === "sent")
    return (
      <div id="hire" className="border border-line px-4 py-10 text-center text-sm">
        <p className="text-accent">✓ sent</p>
        <p className="mt-2 text-fg/80">thanks for reaching out. i'll get back to you soon.</p>
        <button onClick={() => setStatus("idle")} className="mt-4 text-xs text-fg/70 underline-offset-4 hover:text-accent hover:underline">send another</button>
      </div>
    );

  return (
    <form id="hire" action={site.formEndpoint} method="post" onSubmit={submit} className="border border-line">
      <div className={row}><span className="w-16 text-accent">to:</span><span className="text-fg">{site.email}</span></div>
      <label className={row}><span className="w-16 text-accent">from:</span>
        <input name="email" type="email" required autoComplete="email" className={input} placeholder="you@example.com" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
      <label className={row}><span className="w-16 text-accent">subject:</span>
        <input name="subject" type="text" className={input} placeholder="What's this about?" value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
      <textarea name="message" required rows={5} className="block w-full resize-none bg-transparent p-4 text-sm text-fg outline-none placeholder:text-fg/40"
        placeholder="We found your profile and have an opportunity that matches your stack..." value={message} onChange={(e) => setMessage(e.target.value)} />
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="flex items-center justify-between gap-4 px-4 pb-3 text-xs">
        <span className={status === "error" ? "text-red" : "text-transparent"} role="status">
          {status === "error" ? `${error} — you can also email ${site.email}` : "."}
        </span>
        <button type="submit" disabled={status === "sending"} className="text-fg/80 transition-colors hover:text-accent disabled:opacity-60">
          {status === "sending" ? "sending…" : "send"}
        </button>
      </div>
    </form>
  );
}
