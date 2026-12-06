import { i as j, d as A, u as B, a as d, t as r, R as E, j as i, b as e, P as H, F as k, S as b, c as R, f as o, p as D } from "./main-CdOvQdCk.js";
import { s as T, r as u } from "./marketing-YE-fSu4F.js";
const g = (n) => n === 1 ? r(":count person", { count: n.toLocaleString() }) : r(":count people", { count: n.toLocaleString() }), s = (n) => n ? new Date(n).toLocaleString(D(), { dateStyle: "medium", timeStyle: "short" }) : "—", $ = { sent: "ok", queued: "info", sending: "info", failed: "error", skipped: "neutral", active: "ok", paused: "warning", cancelled: "error", scheduled: "info" };
function U({ campaign: n, stats: c, links: f, recipients: x }) {
  const { Card: y, CardContent: w, CardHeader: v, CardTitle: N, CardDescription: S, Button: h, Table: C, TableBody: L, TableCell: l, TableHead: a, TableHeader: q, TableRow: m } = R, { router: p, Link: O } = j, _ = n.type === "automation";
  return A(), B([
    { label: r("Shop"), href: d("commerce") },
    { label: r("Marketing"), href: d("commerce/marketing") },
    { label: _ ? r("Automations") : r("Campaigns"), href: d(_ ? "commerce/marketing/automations" : "commerce/marketing/campaigns") },
    { label: n.name }
  ]), E.useEffect(() => {
    if (c.queued === 0 && n.status !== "sending") return;
    const t = setInterval(() => p.reload({ only: ["campaign", "stats", "links", "recipients"] }), 5e3);
    return () => clearInterval(t);
  }, [c.queued, n.status]), /* @__PURE__ */ i("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      H,
      {
        title: n.name,
        description: /* @__PURE__ */ i(k, { children: [
          "Subject: ",
          n.subject,
          n.trigger ? ` · ${n.trigger}` : "",
          n.started_at ? ` · started ${s(n.started_at)}` : "",
          n.finished_at ? `, finished ${s(n.finished_at)}` : ""
        ] }),
        actions: /* @__PURE__ */ i(k, { children: [
          /* @__PURE__ */ e(b, { tone: $[n.status] ?? "neutral", children: T(n.status) }),
          n.status === "sending" && /* @__PURE__ */ e(h, { variant: "outline", onClick: () => window.confirm(r("Stop sending? Emails not yet sent won't go out.")) && p.post(d(`commerce/marketing/${n.id}/cancel`), {}, { preserveScroll: !0 }), children: r("Stop sending") }),
          n.editable && /* @__PURE__ */ e(h, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e(O, { href: d(`commerce/marketing/${n.id}/edit`), children: r("Edit") }) }),
          /* @__PURE__ */ e(h, { variant: "outline", onClick: () => p.post(d(`commerce/marketing/${n.id}/duplicate`)), children: r("Duplicate") })
        ] })
      }
    ),
    n.status === "sending" && c.recipients === 0 && /* @__PURE__ */ e("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: r("Finding the recipients. The queue worker does this in the background (php artisan queue:work).") }),
    c.queued > 0 && /* @__PURE__ */ e("p", { role: "status", className: "cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: c.queued === 1 ? r(":count email is waiting to be sent by the queue worker.", { count: c.queued.toLocaleString() }) : r(":count emails are waiting to be sent by the queue worker.", { count: c.queued.toLocaleString() }) }),
    /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-3 cm:xl:grid-cols-6", children: [
      /* @__PURE__ */ e(o, { kpi: { key: "sent", label: r("Sent"), value: c.sent.toLocaleString(), hint: c.failed > 0 ? r(":count failed", { count: c.failed }) : r("of :count recipients", { count: c.recipients.toLocaleString() }) } }),
      /* @__PURE__ */ e(o, { kpi: { key: "opened", label: r("Opened"), value: u(c.opened, c.sent), hint: g(c.opened) } }),
      /* @__PURE__ */ e(o, { kpi: { key: "clicked", label: r("Clicked"), value: u(c.clicked, c.sent), hint: g(c.clicked) } }),
      /* @__PURE__ */ e(o, { kpi: { key: "ctor", label: r("Clicked after opening"), value: u(c.clicked, c.opened), hint: r("Of those who opened") } }),
      /* @__PURE__ */ e(o, { kpi: { key: "unsubscribed", label: r("Unsubscribed"), value: u(c.unsubscribed, c.sent), hint: g(c.unsubscribed) } }),
      /* @__PURE__ */ e(o, { kpi: { key: "orders", label: r("Orders"), value: c.converted.toLocaleString(), hint: c.converted > 0 ? c.revenue : r("After a click") } })
    ] }),
    /* @__PURE__ */ i("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
      "Opens are counted when the email's images load, so they are approximate: some inboxes load images for everyone, others never. A click also counts as an open. An order placed within a few days of clicking counts as the email's order.",
      c.skipped > 0 && " " + r(":count not sent: they unsubscribed, already ordered, or got enough marketing emails lately (hover a status for the reason).", { count: c.skipped.toLocaleString() })
    ] }),
    /* @__PURE__ */ i(y, { children: [
      /* @__PURE__ */ i(v, { children: [
        /* @__PURE__ */ e(N, { children: r("Links") }),
        /* @__PURE__ */ e(S, { children: r("Clicks on each link in the email.") })
      ] }),
      /* @__PURE__ */ e(w, { className: "cm:p-0", children: f.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: r("No clicks yet.") }) : /* @__PURE__ */ i(C, { children: [
        /* @__PURE__ */ e(q, { children: /* @__PURE__ */ i(m, { children: [
          /* @__PURE__ */ e(a, { children: r("Link") }),
          /* @__PURE__ */ e(a, { className: "cm:text-right", children: r("People") }),
          /* @__PURE__ */ e(a, { className: "cm:text-right", children: r("Clicks") })
        ] }) }),
        /* @__PURE__ */ e(L, { children: f.map((t) => /* @__PURE__ */ i(m, { children: [
          /* @__PURE__ */ e(l, { className: "cm:max-w-md cm:truncate", children: /* @__PURE__ */ e("a", { href: t.url, target: "_blank", rel: "noreferrer", className: "cm:hover:underline", children: t.url }) }),
          /* @__PURE__ */ e(l, { className: "cm:text-right cm:tabular-nums", children: t.unique_clicks }),
          /* @__PURE__ */ e(l, { className: "cm:text-right cm:tabular-nums", children: t.clicks })
        ] }, t.url)) })
      ] }) })
    ] }),
    /* @__PURE__ */ i(y, { children: [
      /* @__PURE__ */ i(v, { children: [
        /* @__PURE__ */ e(N, { children: r("Latest recipients") }),
        /* @__PURE__ */ e(S, { children: r("The 50 most recent.") })
      ] }),
      /* @__PURE__ */ e(w, { className: "cm:p-0", children: x.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: r("Nobody yet.") }) : /* @__PURE__ */ i(C, { children: [
        /* @__PURE__ */ e(q, { children: /* @__PURE__ */ i(m, { children: [
          /* @__PURE__ */ e(a, { children: r("Email") }),
          /* @__PURE__ */ e(a, { children: r("Status") }),
          /* @__PURE__ */ e(a, { children: r("Sent") }),
          /* @__PURE__ */ e(a, { children: r("Opened") }),
          /* @__PURE__ */ e(a, { children: r("Clicked") }),
          /* @__PURE__ */ e(a, { children: r("Ordered") })
        ] }) }),
        /* @__PURE__ */ e(L, { children: x.map((t) => /* @__PURE__ */ i(m, { children: [
          /* @__PURE__ */ i(l, { children: [
            t.email,
            t.unsubscribed && /* @__PURE__ */ i(k, { children: [
              " ",
              /* @__PURE__ */ e(b, { tone: "warning", children: r("Unsubscribed") })
            ] })
          ] }),
          /* @__PURE__ */ i(l, { children: [
            /* @__PURE__ */ e("span", { title: t.error ?? void 0, children: /* @__PURE__ */ e(b, { tone: $[t.status] ?? "neutral", children: T(t.status) }) }),
            t.error && /* @__PURE__ */ e("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: t.error })
          ] }),
          /* @__PURE__ */ e(l, { className: "cm:whitespace-nowrap", children: s(t.sent_at) }),
          /* @__PURE__ */ e(l, { className: "cm:whitespace-nowrap", children: s(t.opened_at) }),
          /* @__PURE__ */ e(l, { className: "cm:whitespace-nowrap", children: s(t.clicked_at) }),
          /* @__PURE__ */ e(l, { className: "cm:whitespace-nowrap", children: s(t.converted_at) })
        ] }, `${t.email}-${t.sent_at}`)) })
      ] }) })
    ] })
  ] });
}
export {
  U as default
};
