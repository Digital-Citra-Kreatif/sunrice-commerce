import { i as B, g as D, u as H, a as I, b as o, t as e, R as P, j as d, c as r, P as R, F as f, S as g, d as F, k as u, h as l, K as m } from "./main-DvbFJ4f3.js";
import { S as U } from "./StoreTimeNote-BNJanFsg.js";
import { s as L, M as K, r as p } from "./MissedNotice-Bm9nKhF8.js";
import { s as t, N as z } from "./stack-IBrODXW8.js";
const y = (i) => i === 1 ? e(":count person", { count: 1 }) : e(":count people", { count: l(i) }), $ = { sent: "ok", active: "ok", failed: "error", paused: "warning", missed: "warning" };
function W({ campaign: i, stats: n, links: v, recipients: x }) {
  const { Card: N, CardContent: C, CardHeader: w, CardTitle: S, CardDescription: _, Button: b, Table: T, TableBody: O, TableCell: s, TableHead: a, TableHeader: j, TableRow: h } = F, { router: k, Link: A } = B, q = i.type === "automation", [E, M] = D();
  return H(), I([
    { label: e("Shop"), href: o("commerce") },
    { label: e("Marketing"), href: o("commerce/marketing") },
    { label: q ? e("Automations") : e("Campaigns"), href: o(q ? "commerce/marketing/automations" : "commerce/marketing/campaigns") },
    { label: i.name }
  ]), P.useEffect(() => {
    if (n.queued === 0 && i.status !== "sending") return;
    const c = setInterval(() => k.reload({ only: ["campaign", "stats", "links", "recipients"] }), 5e3);
    return () => clearInterval(c);
  }, [n.queued, i.status]), /* @__PURE__ */ d("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(
      R,
      {
        title: i.name,
        description: /* @__PURE__ */ d(f, { children: [
          e("Subject: :subject", { subject: i.subject }),
          i.trigger ? ` · ${i.trigger}` : "",
          i.started_at ? " · " + e("started :date", { date: u(i.started_at) }) : "",
          i.finished_at ? ", " + e("finished :date", { date: u(i.finished_at) }) : ""
        ] }),
        actions: /* @__PURE__ */ d(f, { children: [
          /* @__PURE__ */ r(g, { tone: $[i.status] ?? "neutral", children: L(i.status) }),
          i.status === "sending" && /* @__PURE__ */ r(b, { variant: "outline", onClick: async () => {
            await E({ title: e("Stop sending?"), description: e("Emails not yet sent won't go out."), confirmLabel: e("Stop sending"), destructive: !0 }) && k.post(o(`commerce/marketing/${i.id}/cancel`), {}, { preserveScroll: !0 });
          }, children: e("Stop sending") }),
          i.editable && /* @__PURE__ */ r(b, { variant: "outline", asChild: !0, children: /* @__PURE__ */ r(A, { href: o(`commerce/marketing/${i.id}/edit`), children: e("Edit") }) }),
          /* @__PURE__ */ r(b, { variant: "outline", onClick: () => k.post(o(`commerce/marketing/${i.id}/duplicate`)), children: e("Duplicate") })
        ] }),
        children: /* @__PURE__ */ r(U, { className: "cm:mt-1.5" })
      }
    ),
    i.status === "missed" && /* @__PURE__ */ r(K, { id: i.id, name: i.name, due: i.scheduled_at, graceMinutes: i.grace_minutes ?? null }),
    i.status === "sending" && n.recipients === 0 && /* @__PURE__ */ r("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: e("Finding the recipients. This happens in the background; if it still says so after a few minutes, ask your developer.") }),
    n.queued > 0 && /* @__PURE__ */ r("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: n.queued === 1 ? e("1 email is waiting to be sent. If this number doesn't go down, ask your developer.") : e(":count emails are waiting to be sent. If this number doesn't go down, ask your developer.", { count: l(n.queued) }) }),
    /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-3 cm:xl:grid-cols-6", children: [
      /* @__PURE__ */ r(m, { kpi: { key: "sent", label: e("Sent"), value: l(n.sent), hint: n.failed > 0 ? e(":count failed", { count: l(n.failed) }) : e("of :count recipients", { count: l(n.recipients) }) } }),
      /* @__PURE__ */ r(m, { kpi: { key: "opened", label: e("Opened"), value: p(n.opened, n.sent, l), hint: y(n.opened) } }),
      /* @__PURE__ */ r(m, { kpi: { key: "clicked", label: e("Clicked"), value: p(n.clicked, n.sent, l), hint: y(n.clicked) } }),
      /* @__PURE__ */ r(m, { kpi: { key: "ctor", label: e("Clicked after opening"), value: p(n.clicked, n.opened, l), hint: e("Of those who opened") } }),
      /* @__PURE__ */ r(m, { kpi: { key: "unsubscribed", label: e("Unsubscribed"), value: p(n.unsubscribed, n.sent, l), hint: y(n.unsubscribed) } }),
      /* @__PURE__ */ r(m, { kpi: { key: "orders", label: e("Orders"), value: l(n.converted), hint: n.converted > 0 ? n.revenue : e("After a click") } })
    ] }),
    /* @__PURE__ */ d("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
      e("Opens are counted when the email's images load, so they are approximate: some inboxes load images for everyone, others never. A click also counts as an open."),
      " ",
      e("An order placed within a few days of clicking counts as the email's order."),
      n.skipped > 0 && " " + e(":count not sent: they unsubscribed, already ordered, or got enough marketing emails lately (hover a status for the reason).", { count: l(n.skipped) })
    ] }),
    /* @__PURE__ */ d(N, { children: [
      /* @__PURE__ */ d(w, { children: [
        /* @__PURE__ */ r(S, { children: e("Links") }),
        /* @__PURE__ */ r(_, { children: e("Clicks on each link in the email.") })
      ] }),
      /* @__PURE__ */ r(C, { className: "cm:p-0", children: v.length === 0 ? /* @__PURE__ */ r("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: e("No clicks yet.") }) : /* @__PURE__ */ d(T, { ...t.table, children: [
        /* @__PURE__ */ r(j, { ...t.group, children: /* @__PURE__ */ d(h, { ...t.row, children: [
          /* @__PURE__ */ r(a, { ...t.head(), children: e("Link") }),
          /* @__PURE__ */ r(a, { className: "cm:text-right", ...t.head(), children: e("People") }),
          /* @__PURE__ */ r(a, { className: "cm:text-right", ...t.head(), children: e("Clicks") })
        ] }) }),
        /* @__PURE__ */ r(O, { ...t.group, children: v.map((c) => /* @__PURE__ */ d(h, { ...t.row, children: [
          /* @__PURE__ */ r(s, { ...t.title, children: /* @__PURE__ */ r("div", { className: z, title: c.url, children: /* @__PURE__ */ r("a", { href: c.url, target: "_blank", rel: "noreferrer", className: "cm:hover:underline", children: c.url }) }) }),
          /* @__PURE__ */ r(s, { className: "cm:text-right cm:tabular-nums", ...t.field(e("People")), children: l(c.unique_clicks) }),
          /* @__PURE__ */ r(s, { className: "cm:text-right cm:tabular-nums", ...t.field(e("Clicks")), children: l(c.clicks) })
        ] }, c.url)) })
      ] }) })
    ] }),
    /* @__PURE__ */ d(N, { children: [
      /* @__PURE__ */ d(w, { children: [
        /* @__PURE__ */ r(S, { children: e("Latest recipients") }),
        /* @__PURE__ */ r(_, { children: e("The 50 most recent.") })
      ] }),
      /* @__PURE__ */ r(C, { className: "cm:p-0", children: x.length === 0 ? /* @__PURE__ */ r("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: e("Nobody yet.") }) : /* @__PURE__ */ d(T, { ...t.table, children: [
        /* @__PURE__ */ r(j, { ...t.group, children: /* @__PURE__ */ d(h, { ...t.row, children: [
          /* @__PURE__ */ r(a, { ...t.head(), children: e("Email") }),
          /* @__PURE__ */ r(a, { ...t.head(), children: e("Status") }),
          /* @__PURE__ */ r(a, { ...t.head(), children: e("Sent") }),
          /* @__PURE__ */ r(a, { ...t.head(), children: e("Opened") }),
          /* @__PURE__ */ r(a, { ...t.head(), children: e("Clicked") }),
          /* @__PURE__ */ r(a, { ...t.head(), children: e("Ordered") })
        ] }) }),
        /* @__PURE__ */ r(O, { ...t.group, children: x.map((c) => /* @__PURE__ */ d(h, { ...t.row, children: [
          /* @__PURE__ */ d(s, { ...t.title, children: [
            c.email,
            c.unsubscribed && /* @__PURE__ */ d(f, { children: [
              " ",
              /* @__PURE__ */ r(g, { children: e("Unsubscribed") })
            ] })
          ] }),
          /* @__PURE__ */ d(s, { ...t.field(e("Status")), children: [
            /* @__PURE__ */ r("span", { title: c.error ?? void 0, children: /* @__PURE__ */ r(g, { tone: $[c.status] ?? "neutral", children: L(c.status) }) }),
            c.error && /* @__PURE__ */ r("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: c.error })
          ] }),
          /* @__PURE__ */ r(s, { ...t.field(e("Sent")), children: u(c.sent_at) }),
          /* @__PURE__ */ r(s, { ...t.field(e("Opened")), children: u(c.opened_at) }),
          /* @__PURE__ */ r(s, { ...t.field(e("Clicked")), children: u(c.clicked_at) }),
          /* @__PURE__ */ r(s, { ...t.field(e("Ordered")), children: u(c.converted_at) })
        ] }, `${c.email}-${c.sent_at}`)) })
      ] }) })
    ] }),
    M
  ] });
}
export {
  W as default
};
