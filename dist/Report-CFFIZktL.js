import { i as H, g as I, u as M, a as P, b as s, t as e, R, j as l, c as r, P as F, F as q, S as g, d as U, l as m, k as d, K as u } from "./main-D53EuzU1.js";
import { S as K } from "./StoreTimeNote-DOQ_wwdM.js";
import { s as L, M as z, r as p } from "./MissedNotice-D6Iwk3EK.js";
import { s as i } from "./stack-DEgYvhGU.js";
import { C as $ } from "./Cut-BJVvFsw4.js";
const x = (t) => t === 1 ? e(":count person", { count: 1 }) : e(":count people", { count: d(t) }), B = { sent: "ok", active: "ok", failed: "error", paused: "warning", missed: "warning" };
function X({ campaign: t, stats: n, links: y, recipients: v }) {
  const { Card: C, CardContent: N, CardHeader: w, CardTitle: S, CardDescription: _, Button: k, Table: T, TableBody: O, TableCell: a, TableHead: o, TableHeader: j, TableRow: h } = U, { router: b, Link: A } = H, f = t.type === "automation", [D, E] = I();
  return M(), P([
    { label: e("Shop"), href: s("commerce") },
    { label: e("Marketing"), href: s("commerce/marketing") },
    { label: f ? e("Automations") : e("Campaigns"), href: s(f ? "commerce/marketing/automations" : "commerce/marketing/campaigns") },
    { label: t.name }
  ]), R.useEffect(() => {
    if (n.queued === 0 && t.status !== "sending") return;
    const c = setInterval(() => b.reload({ only: ["campaign", "stats", "links", "recipients"] }), 5e3);
    return () => clearInterval(c);
  }, [n.queued, t.status]), /* @__PURE__ */ l("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(
      F,
      {
        back: { href: s(f ? "commerce/marketing/automations" : "commerce/marketing/campaigns"), label: e("Back") },
        title: t.name,
        description: /* @__PURE__ */ l(q, { children: [
          e("Subject: :subject", { subject: t.subject }),
          t.trigger ? ` · ${t.trigger}` : "",
          t.started_at ? " · " + e("started :date", { date: m(t.started_at) }) : "",
          t.finished_at ? ", " + e("finished :date", { date: m(t.finished_at) }) : ""
        ] }),
        actions: /* @__PURE__ */ l(q, { children: [
          /* @__PURE__ */ r(g, { tone: B[t.status] ?? "neutral", children: L(t.status) }),
          t.status === "sending" && /* @__PURE__ */ r(k, { variant: "outline", onClick: async () => {
            await D({ title: e("Stop sending?"), description: e("Emails not yet sent won't go out."), confirmLabel: e("Stop sending"), destructive: !0 }) && b.post(s(`commerce/marketing/${t.id}/cancel`), {}, { preserveScroll: !0 });
          }, children: e("Stop sending") }),
          t.editable && /* @__PURE__ */ r(k, { variant: "outline", asChild: !0, children: /* @__PURE__ */ r(A, { href: s(`commerce/marketing/${t.id}/edit`), children: e("Edit") }) }),
          /* @__PURE__ */ r(k, { variant: "outline", onClick: () => b.post(s(`commerce/marketing/${t.id}/duplicate`)), children: e("Duplicate") })
        ] }),
        children: /* @__PURE__ */ r(K, { className: "cm:mt-1.5" })
      }
    ),
    t.status === "missed" && /* @__PURE__ */ r(z, { id: t.id, name: t.name, due: t.scheduled_at, graceMinutes: t.grace_minutes ?? null }),
    t.status === "sending" && n.recipients === 0 && /* @__PURE__ */ r("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: e("Finding the recipients. This happens in the background; if it still says so after a few minutes, ask your developer.") }),
    n.queued > 0 && /* @__PURE__ */ r("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: n.queued === 1 ? e("1 email is waiting to be sent. If this number doesn't go down, ask your developer.") : e(":count emails are waiting to be sent. If this number doesn't go down, ask your developer.", { count: d(n.queued) }) }),
    /* @__PURE__ */ l("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-3 cm:xl:grid-cols-6", children: [
      /* @__PURE__ */ r(u, { kpi: { key: "sent", label: e("Sent"), value: d(n.sent), hint: n.failed > 0 ? e(":count failed", { count: d(n.failed) }) : e("of :count recipients", { count: d(n.recipients) }) } }),
      /* @__PURE__ */ r(u, { kpi: { key: "opened", label: e("Opened"), value: p(n.opened, n.sent, d), hint: x(n.opened) } }),
      /* @__PURE__ */ r(u, { kpi: { key: "clicked", label: e("Clicked"), value: p(n.clicked, n.sent, d), hint: x(n.clicked) } }),
      /* @__PURE__ */ r(u, { kpi: { key: "ctor", label: e("Clicked after opening"), value: p(n.clicked, n.opened, d), hint: e("Of those who opened") } }),
      /* @__PURE__ */ r(u, { kpi: { key: "unsubscribed", label: e("Unsubscribed"), value: p(n.unsubscribed, n.sent, d), hint: x(n.unsubscribed) } }),
      /* @__PURE__ */ r(u, { kpi: { key: "orders", label: e("Orders"), value: d(n.converted), hint: n.converted > 0 ? n.revenue : e("After a click") } })
    ] }),
    /* @__PURE__ */ l("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
      e("Opens are counted when the email's images load, so they are approximate: some inboxes load images for everyone, others never. A click also counts as an open."),
      " ",
      e("An order placed within a few days of clicking counts as the email's order."),
      n.skipped > 0 && " " + e(":count not sent: they unsubscribed, already ordered, or got enough marketing emails lately (hover a status for the reason).", { count: d(n.skipped) })
    ] }),
    /* @__PURE__ */ l(C, { children: [
      /* @__PURE__ */ l(w, { children: [
        /* @__PURE__ */ r(S, { children: e("Links") }),
        /* @__PURE__ */ r(_, { children: e("Clicks on each link in the email.") })
      ] }),
      /* @__PURE__ */ r(N, { className: "cm:p-0", children: y.length === 0 ? /* @__PURE__ */ r("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: e("No clicks yet.") }) : /* @__PURE__ */ l(T, { ...i.table, children: [
        /* @__PURE__ */ r(j, { ...i.group, children: /* @__PURE__ */ l(h, { ...i.row, children: [
          /* @__PURE__ */ r(o, { ...i.head(), children: e("Link") }),
          /* @__PURE__ */ r(o, { className: "cm:text-right", ...i.head(), children: e("People") }),
          /* @__PURE__ */ r(o, { className: "cm:text-right", ...i.head(), children: e("Clicks") })
        ] }) }),
        /* @__PURE__ */ r(O, { ...i.group, children: y.map((c) => /* @__PURE__ */ l(h, { ...i.row, children: [
          /* @__PURE__ */ r(a, { ...i.title, children: /* @__PURE__ */ r($, { name: !0, text: c.url, children: /* @__PURE__ */ r("a", { href: c.url, target: "_blank", rel: "noreferrer", className: "cm:hover:underline", children: c.url }) }) }),
          /* @__PURE__ */ r(a, { className: "cm:text-right cm:tabular-nums", ...i.field(e("People")), children: d(c.unique_clicks) }),
          /* @__PURE__ */ r(a, { className: "cm:text-right cm:tabular-nums", ...i.field(e("Clicks")), children: d(c.clicks) })
        ] }, c.url)) })
      ] }) })
    ] }),
    /* @__PURE__ */ l(C, { children: [
      /* @__PURE__ */ l(w, { children: [
        /* @__PURE__ */ r(S, { children: e("Latest recipients") }),
        /* @__PURE__ */ r(_, { children: e("The 50 most recent.") })
      ] }),
      /* @__PURE__ */ r(N, { className: "cm:p-0", children: v.length === 0 ? /* @__PURE__ */ r("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: e("Nobody yet.") }) : /* @__PURE__ */ l(T, { ...i.table, children: [
        /* @__PURE__ */ r(j, { ...i.group, children: /* @__PURE__ */ l(h, { ...i.row, children: [
          /* @__PURE__ */ r(o, { ...i.head(), children: e("Email") }),
          /* @__PURE__ */ r(o, { ...i.head(), children: e("Status") }),
          /* @__PURE__ */ r(o, { ...i.head(), children: e("Sent") }),
          /* @__PURE__ */ r(o, { ...i.head(), children: e("Opened") }),
          /* @__PURE__ */ r(o, { ...i.head(), children: e("Clicked") }),
          /* @__PURE__ */ r(o, { ...i.head(), children: e("Ordered") })
        ] }) }),
        /* @__PURE__ */ r(O, { ...i.group, children: v.map((c) => /* @__PURE__ */ l(h, { ...i.row, children: [
          /* @__PURE__ */ l(a, { ...i.title, children: [
            /* @__PURE__ */ r($, { name: !0, text: c.email, children: c.email }),
            c.unsubscribed && /* @__PURE__ */ r(g, { children: e("Unsubscribed") })
          ] }),
          /* @__PURE__ */ l(a, { ...i.field(e("Status")), children: [
            /* @__PURE__ */ r("span", { title: c.error ?? void 0, children: /* @__PURE__ */ r(g, { tone: B[c.status] ?? "neutral", children: L(c.status) }) }),
            c.error && /* @__PURE__ */ r("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: c.error })
          ] }),
          /* @__PURE__ */ r(a, { ...i.field(e("Sent")), children: m(c.sent_at) }),
          /* @__PURE__ */ r(a, { ...i.field(e("Opened")), children: m(c.opened_at) }),
          /* @__PURE__ */ r(a, { ...i.field(e("Clicked")), children: m(c.clicked_at) }),
          /* @__PURE__ */ r(a, { ...i.field(e("Ordered")), children: m(c.converted_at) })
        ] }, `${c.email}-${c.sent_at}`)) })
      ] }) })
    ] }),
    E
  ] });
}
export {
  X as default
};
