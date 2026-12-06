import { i as O, d as j, u as A, a as d, R as B, j as i, b as e, P as E, F as p, S as k, c as H, f as a } from "./main-DV7jFbZN.js";
import { s as _, r as m } from "./marketing-C4fYHBs3.js";
const b = (r) => `${r.toLocaleString()} ${r === 1 ? "person" : "people"}`, o = (r) => r ? new Date(r).toLocaleString(void 0, { dateStyle: "medium", timeStyle: "short" }) : "—", q = { sent: "ok", queued: "info", sending: "info", failed: "error", skipped: "neutral", active: "ok", paused: "warning", cancelled: "error", scheduled: "info" };
function F({ campaign: r, stats: n, links: g, recipients: f }) {
  const { Card: x, CardContent: y, CardHeader: w, CardTitle: v, CardDescription: N, Button: h, Table: S, TableBody: C, TableCell: t, TableHead: l, TableHeader: $, TableRow: s } = H, { router: u, Link: T } = O, L = r.type === "automation";
  return j(), A([
    { label: "Shop", href: d("commerce") },
    { label: "Marketing", href: d("commerce/marketing") },
    { label: L ? "Automations" : "Campaigns", href: d(L ? "commerce/marketing/automations" : "commerce/marketing/campaigns") },
    { label: r.name }
  ]), B.useEffect(() => {
    if (n.queued === 0 && r.status !== "sending") return;
    const c = setInterval(() => u.reload({ only: ["campaign", "stats", "links", "recipients"] }), 5e3);
    return () => clearInterval(c);
  }, [n.queued, r.status]), /* @__PURE__ */ i("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      E,
      {
        title: r.name,
        description: /* @__PURE__ */ i(p, { children: [
          "Subject: ",
          r.subject,
          r.trigger ? ` · ${r.trigger}` : "",
          r.started_at ? ` · started ${o(r.started_at)}` : "",
          r.finished_at ? `, finished ${o(r.finished_at)}` : ""
        ] }),
        actions: /* @__PURE__ */ i(p, { children: [
          /* @__PURE__ */ e(k, { tone: q[r.status] ?? "neutral", children: _(r.status) }),
          r.status === "sending" && /* @__PURE__ */ e(h, { variant: "outline", onClick: () => window.confirm("Stop sending? Emails not yet sent won't go out.") && u.post(d(`commerce/marketing/${r.id}/cancel`), {}, { preserveScroll: !0 }), children: "Stop sending" }),
          r.editable && /* @__PURE__ */ e(h, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e(T, { href: d(`commerce/marketing/${r.id}/edit`), children: "Edit" }) }),
          /* @__PURE__ */ e(h, { variant: "outline", onClick: () => u.post(d(`commerce/marketing/${r.id}/duplicate`)), children: "Duplicate" })
        ] })
      }
    ),
    r.status === "sending" && n.recipients === 0 && /* @__PURE__ */ e("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: "Finding the recipients. The queue worker does this in the background (php artisan queue:work)." }),
    n.queued > 0 && /* @__PURE__ */ i("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: [
      n.queued.toLocaleString(),
      " ",
      n.queued === 1 ? "email is" : "emails are",
      " waiting to be sent by the queue worker."
    ] }),
    /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-3 cm:xl:grid-cols-6", children: [
      /* @__PURE__ */ e(a, { kpi: { key: "sent", label: "Sent", value: n.sent.toLocaleString(), hint: n.failed > 0 ? `${n.failed} failed` : `of ${n.recipients.toLocaleString()} recipients` } }),
      /* @__PURE__ */ e(a, { kpi: { key: "opened", label: "Opened", value: m(n.opened, n.sent), hint: b(n.opened) } }),
      /* @__PURE__ */ e(a, { kpi: { key: "clicked", label: "Clicked", value: m(n.clicked, n.sent), hint: b(n.clicked) } }),
      /* @__PURE__ */ e(a, { kpi: { key: "ctor", label: "Clicked after opening", value: m(n.clicked, n.opened), hint: "Of those who opened" } }),
      /* @__PURE__ */ e(a, { kpi: { key: "unsubscribed", label: "Unsubscribed", value: m(n.unsubscribed, n.sent), hint: b(n.unsubscribed) } }),
      /* @__PURE__ */ e(a, { kpi: { key: "orders", label: "Orders", value: n.converted.toLocaleString(), hint: n.converted > 0 ? n.revenue : "After a click" } })
    ] }),
    /* @__PURE__ */ i("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
      "Opens are counted when the email's images load, so they are approximate: some inboxes load images for everyone, others never. A click also counts as an open. An order placed within a few days of clicking counts as the email's order.",
      n.skipped > 0 && ` ${n.skipped.toLocaleString()} not sent: they unsubscribed, already ordered, or got enough marketing emails lately (hover a status for the reason).`
    ] }),
    /* @__PURE__ */ i(x, { children: [
      /* @__PURE__ */ i(w, { children: [
        /* @__PURE__ */ e(v, { children: "Links" }),
        /* @__PURE__ */ e(N, { children: "Clicks on each link in the email." })
      ] }),
      /* @__PURE__ */ e(y, { className: "cm:p-0", children: g.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: "No clicks yet." }) : /* @__PURE__ */ i(S, { children: [
        /* @__PURE__ */ e($, { children: /* @__PURE__ */ i(s, { children: [
          /* @__PURE__ */ e(l, { children: "Link" }),
          /* @__PURE__ */ e(l, { className: "cm:text-right", children: "People" }),
          /* @__PURE__ */ e(l, { className: "cm:text-right", children: "Clicks" })
        ] }) }),
        /* @__PURE__ */ e(C, { children: g.map((c) => /* @__PURE__ */ i(s, { children: [
          /* @__PURE__ */ e(t, { className: "cm:max-w-md cm:truncate", children: /* @__PURE__ */ e("a", { href: c.url, target: "_blank", rel: "noreferrer", className: "cm:hover:underline", children: c.url }) }),
          /* @__PURE__ */ e(t, { className: "cm:text-right cm:tabular-nums", children: c.unique_clicks }),
          /* @__PURE__ */ e(t, { className: "cm:text-right cm:tabular-nums", children: c.clicks })
        ] }, c.url)) })
      ] }) })
    ] }),
    /* @__PURE__ */ i(x, { children: [
      /* @__PURE__ */ i(w, { children: [
        /* @__PURE__ */ e(v, { children: "Latest recipients" }),
        /* @__PURE__ */ e(N, { children: "The 50 most recent." })
      ] }),
      /* @__PURE__ */ e(y, { className: "cm:p-0", children: f.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: "Nobody yet." }) : /* @__PURE__ */ i(S, { children: [
        /* @__PURE__ */ e($, { children: /* @__PURE__ */ i(s, { children: [
          /* @__PURE__ */ e(l, { children: "Email" }),
          /* @__PURE__ */ e(l, { children: "Status" }),
          /* @__PURE__ */ e(l, { children: "Sent" }),
          /* @__PURE__ */ e(l, { children: "Opened" }),
          /* @__PURE__ */ e(l, { children: "Clicked" }),
          /* @__PURE__ */ e(l, { children: "Ordered" })
        ] }) }),
        /* @__PURE__ */ e(C, { children: f.map((c) => /* @__PURE__ */ i(s, { children: [
          /* @__PURE__ */ i(t, { children: [
            c.email,
            c.unsubscribed && /* @__PURE__ */ i(p, { children: [
              " ",
              /* @__PURE__ */ e(k, { tone: "warning", children: "Unsubscribed" })
            ] })
          ] }),
          /* @__PURE__ */ i(t, { children: [
            /* @__PURE__ */ e("span", { title: c.error ?? void 0, children: /* @__PURE__ */ e(k, { tone: q[c.status] ?? "neutral", children: _(c.status) }) }),
            c.error && /* @__PURE__ */ e("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: c.error })
          ] }),
          /* @__PURE__ */ e(t, { className: "cm:whitespace-nowrap", children: o(c.sent_at) }),
          /* @__PURE__ */ e(t, { className: "cm:whitespace-nowrap", children: o(c.opened_at) }),
          /* @__PURE__ */ e(t, { className: "cm:whitespace-nowrap", children: o(c.clicked_at) }),
          /* @__PURE__ */ e(t, { className: "cm:whitespace-nowrap", children: o(c.converted_at) })
        ] }, `${c.email}-${c.sent_at}`)) })
      ] }) })
    ] })
  ] });
}
export {
  F as default
};
