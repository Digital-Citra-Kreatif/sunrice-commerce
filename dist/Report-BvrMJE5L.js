import { i as D, g as E, u as H, a as I, b as a, t as r, R as M, j as c, c as e, P as R, F as k, S as f, d as F, k as o, h as l, K as m } from "./main-BpGCN7dO.js";
import { S as P } from "./StoreTimeNote-BD7iPBNA.js";
import { s as L, M as U, r as h } from "./MissedNotice-CyzTMPF8.js";
const g = (n) => n === 1 ? r(":count person", { count: 1 }) : r(":count people", { count: l(n) }), O = { sent: "ok", queued: "info", sending: "info", failed: "error", skipped: "neutral", active: "ok", paused: "warning", cancelled: "error", scheduled: "info", missed: "warning" };
function J({ campaign: n, stats: i, links: y, recipients: x }) {
  const { Card: v, CardContent: N, CardHeader: w, CardTitle: C, CardDescription: S, Button: p, Table: _, TableBody: T, TableCell: d, TableHead: s, TableHeader: j, TableRow: u } = F, { router: b, Link: $ } = D, q = n.type === "automation", [A, B] = E();
  return H(), I([
    { label: r("Shop"), href: a("commerce") },
    { label: r("Marketing"), href: a("commerce/marketing") },
    { label: q ? r("Automations") : r("Campaigns"), href: a(q ? "commerce/marketing/automations" : "commerce/marketing/campaigns") },
    { label: n.name }
  ]), M.useEffect(() => {
    if (i.queued === 0 && n.status !== "sending") return;
    const t = setInterval(() => b.reload({ only: ["campaign", "stats", "links", "recipients"] }), 5e3);
    return () => clearInterval(t);
  }, [i.queued, n.status]), /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      R,
      {
        title: n.name,
        description: /* @__PURE__ */ c(k, { children: [
          r("Subject: :subject", { subject: n.subject }),
          n.trigger ? ` · ${n.trigger}` : "",
          n.started_at ? " · " + r("started :date", { date: o(n.started_at) }) : "",
          n.finished_at ? ", " + r("finished :date", { date: o(n.finished_at) }) : ""
        ] }),
        actions: /* @__PURE__ */ c(k, { children: [
          /* @__PURE__ */ e(f, { tone: O[n.status] ?? "neutral", children: L(n.status) }),
          n.status === "sending" && /* @__PURE__ */ e(p, { variant: "outline", onClick: async () => {
            await A({ title: r("Stop sending?"), description: r("Emails not yet sent won't go out."), confirmLabel: r("Stop sending"), destructive: !0 }) && b.post(a(`commerce/marketing/${n.id}/cancel`), {}, { preserveScroll: !0 });
          }, children: r("Stop sending") }),
          n.editable && /* @__PURE__ */ e(p, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e($, { href: a(`commerce/marketing/${n.id}/edit`), children: r("Edit") }) }),
          /* @__PURE__ */ e(p, { variant: "outline", onClick: () => b.post(a(`commerce/marketing/${n.id}/duplicate`)), children: r("Duplicate") })
        ] }),
        children: /* @__PURE__ */ e(P, { className: "cm:mt-1.5" })
      }
    ),
    n.status === "missed" && /* @__PURE__ */ e(U, { id: n.id, name: n.name, due: n.scheduled_at, graceMinutes: n.grace_minutes ?? null }),
    n.status === "sending" && i.recipients === 0 && /* @__PURE__ */ e("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: r("Finding the recipients. This happens in the background; if it still says so after a few minutes, ask your developer.") }),
    i.queued > 0 && /* @__PURE__ */ e("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: i.queued === 1 ? r("1 email is waiting to be sent. If this number doesn't go down, ask your developer.") : r(":count emails are waiting to be sent. If this number doesn't go down, ask your developer.", { count: l(i.queued) }) }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-3 cm:xl:grid-cols-6", children: [
      /* @__PURE__ */ e(m, { kpi: { key: "sent", label: r("Sent"), value: l(i.sent), hint: i.failed > 0 ? r(":count failed", { count: l(i.failed) }) : r("of :count recipients", { count: l(i.recipients) }) } }),
      /* @__PURE__ */ e(m, { kpi: { key: "opened", label: r("Opened"), value: h(i.opened, i.sent, l), hint: g(i.opened) } }),
      /* @__PURE__ */ e(m, { kpi: { key: "clicked", label: r("Clicked"), value: h(i.clicked, i.sent, l), hint: g(i.clicked) } }),
      /* @__PURE__ */ e(m, { kpi: { key: "ctor", label: r("Clicked after opening"), value: h(i.clicked, i.opened, l), hint: r("Of those who opened") } }),
      /* @__PURE__ */ e(m, { kpi: { key: "unsubscribed", label: r("Unsubscribed"), value: h(i.unsubscribed, i.sent, l), hint: g(i.unsubscribed) } }),
      /* @__PURE__ */ e(m, { kpi: { key: "orders", label: r("Orders"), value: l(i.converted), hint: i.converted > 0 ? i.revenue : r("After a click") } })
    ] }),
    /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
      r("Opens are counted when the email's images load, so they are approximate: some inboxes load images for everyone, others never. A click also counts as an open."),
      " ",
      r("An order placed within a few days of clicking counts as the email's order."),
      i.skipped > 0 && " " + r(":count not sent: they unsubscribed, already ordered, or got enough marketing emails lately (hover a status for the reason).", { count: l(i.skipped) })
    ] }),
    /* @__PURE__ */ c(v, { children: [
      /* @__PURE__ */ c(w, { children: [
        /* @__PURE__ */ e(C, { children: r("Links") }),
        /* @__PURE__ */ e(S, { children: r("Clicks on each link in the email.") })
      ] }),
      /* @__PURE__ */ e(N, { className: "cm:p-0", children: y.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: r("No clicks yet.") }) : /* @__PURE__ */ c(_, { children: [
        /* @__PURE__ */ e(j, { children: /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ e(s, { children: r("Link") }),
          /* @__PURE__ */ e(s, { className: "cm:text-right", children: r("People") }),
          /* @__PURE__ */ e(s, { className: "cm:text-right", children: r("Clicks") })
        ] }) }),
        /* @__PURE__ */ e(T, { children: y.map((t) => /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ e(d, { className: "cm:max-w-md cm:truncate", children: /* @__PURE__ */ e("a", { href: t.url, target: "_blank", rel: "noreferrer", className: "cm:hover:underline", children: t.url }) }),
          /* @__PURE__ */ e(d, { className: "cm:text-right cm:tabular-nums", children: l(t.unique_clicks) }),
          /* @__PURE__ */ e(d, { className: "cm:text-right cm:tabular-nums", children: l(t.clicks) })
        ] }, t.url)) })
      ] }) })
    ] }),
    /* @__PURE__ */ c(v, { children: [
      /* @__PURE__ */ c(w, { children: [
        /* @__PURE__ */ e(C, { children: r("Latest recipients") }),
        /* @__PURE__ */ e(S, { children: r("The 50 most recent.") })
      ] }),
      /* @__PURE__ */ e(N, { className: "cm:p-0", children: x.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: r("Nobody yet.") }) : /* @__PURE__ */ c(_, { children: [
        /* @__PURE__ */ e(j, { children: /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ e(s, { children: r("Email") }),
          /* @__PURE__ */ e(s, { children: r("Status") }),
          /* @__PURE__ */ e(s, { children: r("Sent") }),
          /* @__PURE__ */ e(s, { children: r("Opened") }),
          /* @__PURE__ */ e(s, { children: r("Clicked") }),
          /* @__PURE__ */ e(s, { children: r("Ordered") })
        ] }) }),
        /* @__PURE__ */ e(T, { children: x.map((t) => /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c(d, { children: [
            t.email,
            t.unsubscribed && /* @__PURE__ */ c(k, { children: [
              " ",
              /* @__PURE__ */ e(f, { tone: "warning", children: r("Unsubscribed") })
            ] })
          ] }),
          /* @__PURE__ */ c(d, { children: [
            /* @__PURE__ */ e("span", { title: t.error ?? void 0, children: /* @__PURE__ */ e(f, { tone: O[t.status] ?? "neutral", children: L(t.status) }) }),
            t.error && /* @__PURE__ */ e("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: t.error })
          ] }),
          /* @__PURE__ */ e(d, { className: "cm:whitespace-nowrap", children: o(t.sent_at) }),
          /* @__PURE__ */ e(d, { className: "cm:whitespace-nowrap", children: o(t.opened_at) }),
          /* @__PURE__ */ e(d, { className: "cm:whitespace-nowrap", children: o(t.clicked_at) }),
          /* @__PURE__ */ e(d, { className: "cm:whitespace-nowrap", children: o(t.converted_at) })
        ] }, `${t.email}-${t.sent_at}`)) })
      ] }) })
    ] }),
    B
  ] });
}
export {
  J as default
};
