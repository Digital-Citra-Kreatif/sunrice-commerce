import { i as H, g as I, u as M, a as P, b as o, t as e, R, j as d, c as r, P as F, F as q, S as f, d as U, k as m, h as l, K as u } from "./main-DshkFoqQ.js";
import { S as K } from "./StoreTimeNote-N7G5JHzn.js";
import { s as L, M as z, r as p } from "./MissedNotice-BGITf7fw.js";
import { s as i } from "./stack-DEgYvhGU.js";
import { C as $ } from "./Cut-JGtMZzra.js";
const g = (t) => t === 1 ? e(":count person", { count: 1 }) : e(":count people", { count: l(t) }), A = { sent: "ok", active: "ok", failed: "error", paused: "warning", missed: "warning" };
function X({ campaign: t, stats: n, links: x, recipients: y }) {
  const { Card: v, CardContent: C, CardHeader: N, CardTitle: w, CardDescription: S, Button: b, Table: _, TableBody: T, TableCell: a, TableHead: s, TableHeader: O, TableRow: h } = U, { router: k, Link: B } = H, j = t.type === "automation", [D, E] = I();
  return M(), P([
    { label: e("Shop"), href: o("commerce") },
    { label: e("Marketing"), href: o("commerce/marketing") },
    { label: j ? e("Automations") : e("Campaigns"), href: o(j ? "commerce/marketing/automations" : "commerce/marketing/campaigns") },
    { label: t.name }
  ]), R.useEffect(() => {
    if (n.queued === 0 && t.status !== "sending") return;
    const c = setInterval(() => k.reload({ only: ["campaign", "stats", "links", "recipients"] }), 5e3);
    return () => clearInterval(c);
  }, [n.queued, t.status]), /* @__PURE__ */ d("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(
      F,
      {
        title: t.name,
        description: /* @__PURE__ */ d(q, { children: [
          e("Subject: :subject", { subject: t.subject }),
          t.trigger ? ` · ${t.trigger}` : "",
          t.started_at ? " · " + e("started :date", { date: m(t.started_at) }) : "",
          t.finished_at ? ", " + e("finished :date", { date: m(t.finished_at) }) : ""
        ] }),
        actions: /* @__PURE__ */ d(q, { children: [
          /* @__PURE__ */ r(f, { tone: A[t.status] ?? "neutral", children: L(t.status) }),
          t.status === "sending" && /* @__PURE__ */ r(b, { variant: "outline", onClick: async () => {
            await D({ title: e("Stop sending?"), description: e("Emails not yet sent won't go out."), confirmLabel: e("Stop sending"), destructive: !0 }) && k.post(o(`commerce/marketing/${t.id}/cancel`), {}, { preserveScroll: !0 });
          }, children: e("Stop sending") }),
          t.editable && /* @__PURE__ */ r(b, { variant: "outline", asChild: !0, children: /* @__PURE__ */ r(B, { href: o(`commerce/marketing/${t.id}/edit`), children: e("Edit") }) }),
          /* @__PURE__ */ r(b, { variant: "outline", onClick: () => k.post(o(`commerce/marketing/${t.id}/duplicate`)), children: e("Duplicate") })
        ] }),
        children: /* @__PURE__ */ r(K, { className: "cm:mt-1.5" })
      }
    ),
    t.status === "missed" && /* @__PURE__ */ r(z, { id: t.id, name: t.name, due: t.scheduled_at, graceMinutes: t.grace_minutes ?? null }),
    t.status === "sending" && n.recipients === 0 && /* @__PURE__ */ r("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: e("Finding the recipients. This happens in the background; if it still says so after a few minutes, ask your developer.") }),
    n.queued > 0 && /* @__PURE__ */ r("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: n.queued === 1 ? e("1 email is waiting to be sent. If this number doesn't go down, ask your developer.") : e(":count emails are waiting to be sent. If this number doesn't go down, ask your developer.", { count: l(n.queued) }) }),
    /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-3 cm:xl:grid-cols-6", children: [
      /* @__PURE__ */ r(u, { kpi: { key: "sent", label: e("Sent"), value: l(n.sent), hint: n.failed > 0 ? e(":count failed", { count: l(n.failed) }) : e("of :count recipients", { count: l(n.recipients) }) } }),
      /* @__PURE__ */ r(u, { kpi: { key: "opened", label: e("Opened"), value: p(n.opened, n.sent, l), hint: g(n.opened) } }),
      /* @__PURE__ */ r(u, { kpi: { key: "clicked", label: e("Clicked"), value: p(n.clicked, n.sent, l), hint: g(n.clicked) } }),
      /* @__PURE__ */ r(u, { kpi: { key: "ctor", label: e("Clicked after opening"), value: p(n.clicked, n.opened, l), hint: e("Of those who opened") } }),
      /* @__PURE__ */ r(u, { kpi: { key: "unsubscribed", label: e("Unsubscribed"), value: p(n.unsubscribed, n.sent, l), hint: g(n.unsubscribed) } }),
      /* @__PURE__ */ r(u, { kpi: { key: "orders", label: e("Orders"), value: l(n.converted), hint: n.converted > 0 ? n.revenue : e("After a click") } })
    ] }),
    /* @__PURE__ */ d("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
      e("Opens are counted when the email's images load, so they are approximate: some inboxes load images for everyone, others never. A click also counts as an open."),
      " ",
      e("An order placed within a few days of clicking counts as the email's order."),
      n.skipped > 0 && " " + e(":count not sent: they unsubscribed, already ordered, or got enough marketing emails lately (hover a status for the reason).", { count: l(n.skipped) })
    ] }),
    /* @__PURE__ */ d(v, { children: [
      /* @__PURE__ */ d(N, { children: [
        /* @__PURE__ */ r(w, { children: e("Links") }),
        /* @__PURE__ */ r(S, { children: e("Clicks on each link in the email.") })
      ] }),
      /* @__PURE__ */ r(C, { className: "cm:p-0", children: x.length === 0 ? /* @__PURE__ */ r("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: e("No clicks yet.") }) : /* @__PURE__ */ d(_, { ...i.table, children: [
        /* @__PURE__ */ r(O, { ...i.group, children: /* @__PURE__ */ d(h, { ...i.row, children: [
          /* @__PURE__ */ r(s, { ...i.head(), children: e("Link") }),
          /* @__PURE__ */ r(s, { className: "cm:text-right", ...i.head(), children: e("People") }),
          /* @__PURE__ */ r(s, { className: "cm:text-right", ...i.head(), children: e("Clicks") })
        ] }) }),
        /* @__PURE__ */ r(T, { ...i.group, children: x.map((c) => /* @__PURE__ */ d(h, { ...i.row, children: [
          /* @__PURE__ */ r(a, { ...i.title, children: /* @__PURE__ */ r($, { name: !0, text: c.url, children: /* @__PURE__ */ r("a", { href: c.url, target: "_blank", rel: "noreferrer", className: "cm:hover:underline", children: c.url }) }) }),
          /* @__PURE__ */ r(a, { className: "cm:text-right cm:tabular-nums", ...i.field(e("People")), children: l(c.unique_clicks) }),
          /* @__PURE__ */ r(a, { className: "cm:text-right cm:tabular-nums", ...i.field(e("Clicks")), children: l(c.clicks) })
        ] }, c.url)) })
      ] }) })
    ] }),
    /* @__PURE__ */ d(v, { children: [
      /* @__PURE__ */ d(N, { children: [
        /* @__PURE__ */ r(w, { children: e("Latest recipients") }),
        /* @__PURE__ */ r(S, { children: e("The 50 most recent.") })
      ] }),
      /* @__PURE__ */ r(C, { className: "cm:p-0", children: y.length === 0 ? /* @__PURE__ */ r("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: e("Nobody yet.") }) : /* @__PURE__ */ d(_, { ...i.table, children: [
        /* @__PURE__ */ r(O, { ...i.group, children: /* @__PURE__ */ d(h, { ...i.row, children: [
          /* @__PURE__ */ r(s, { ...i.head(), children: e("Email") }),
          /* @__PURE__ */ r(s, { ...i.head(), children: e("Status") }),
          /* @__PURE__ */ r(s, { ...i.head(), children: e("Sent") }),
          /* @__PURE__ */ r(s, { ...i.head(), children: e("Opened") }),
          /* @__PURE__ */ r(s, { ...i.head(), children: e("Clicked") }),
          /* @__PURE__ */ r(s, { ...i.head(), children: e("Ordered") })
        ] }) }),
        /* @__PURE__ */ r(T, { ...i.group, children: y.map((c) => /* @__PURE__ */ d(h, { ...i.row, children: [
          /* @__PURE__ */ d(a, { ...i.title, children: [
            /* @__PURE__ */ r($, { name: !0, text: c.email, children: c.email }),
            c.unsubscribed && /* @__PURE__ */ r(f, { children: e("Unsubscribed") })
          ] }),
          /* @__PURE__ */ d(a, { ...i.field(e("Status")), children: [
            /* @__PURE__ */ r("span", { title: c.error ?? void 0, children: /* @__PURE__ */ r(f, { tone: A[c.status] ?? "neutral", children: L(c.status) }) }),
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
