import { j as a, c as e, d as y, t, R as g, i as S, f as P, F as m, b as T } from "./main-DshkFoqQ.js";
function F({ url: r, pdf: o, alt: h, compact: c = !1 }) {
  const { Button: d } = y;
  return o ? /* @__PURE__ */ a("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", "data-proof": "pdf", children: [
    /* @__PURE__ */ e(d, { type: "button", size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ e("a", { href: `${r}${r.includes("?") ? "&" : "?"}view=1`, target: "_blank", rel: "noopener noreferrer", children: t("Open PDF proof") }) }),
    /* @__PURE__ */ e(d, { type: "button", size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e("a", { href: r, download: !0, children: t("Download") }) })
  ] }) : /* @__PURE__ */ e(
    "a",
    {
      href: r,
      target: "_blank",
      rel: "noopener noreferrer",
      "data-proof": "image",
      title: t("Open the proof full size"),
      className: c ? "cm:block cm:size-16 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted" : "cm:block",
      children: /* @__PURE__ */ e(
        "img",
        {
          src: r,
          alt: h,
          loading: "lazy",
          decoding: "async",
          className: c ? "cm:size-full cm:object-cover" : "cm:max-h-72 cm:w-full cm:rounded-md cm:border cm:bg-muted cm:object-contain"
        }
      )
    }
  );
}
function B({ confirmation: r }) {
  const { Button: o, Dialog: h, DialogTrigger: c, DialogContent: d, DialogFooter: k, DialogHeader: w, DialogTitle: C, DialogDescription: D, Label: N, Textarea: j } = y, [_, p] = g.useState(!1), [l, u] = g.useState(!1), [b, f] = g.useState(""), n = S.useForm({ reason: "", anyway: !1 }), s = r.status === "submitted", R = (i) => {
    p(i), i && (u(!1), f(""), n.reset());
  }, v = (i) => {
    f(""), n.post(T(`commerce/confirmations/${r.id}/${i}`), {
      preserveScroll: !0,
      onSuccess: (z) => {
        const x = z.props.flash?.error;
        x ? f(x) : p(!1);
      }
    });
  };
  return /* @__PURE__ */ a(h, { open: _, onOpenChange: R, children: [
    /* @__PURE__ */ e(c, { asChild: !0, children: /* @__PURE__ */ e(o, { type: "button", size: "sm", variant: s ? "default" : "outline", children: s ? t("Check payment") : t("View") }) }),
    /* @__PURE__ */ a(d, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-xl", children: [
      /* @__PURE__ */ a(w, { children: [
        /* @__PURE__ */ e(C, { children: l ? t("Reject payment confirmation") : t("Payment confirmation") }),
        /* @__PURE__ */ a(D, { children: [
          r.order.number,
          " · ",
          r.order.customer
        ] })
      ] }),
      /* @__PURE__ */ a("dl", { className: "cm:grid cm:grid-cols-[auto_1fr] cm:gap-x-4 cm:gap-y-1 cm:text-sm", children: [
        /* @__PURE__ */ e("dt", { children: t("Amount sent") }),
        /* @__PURE__ */ e("dd", { className: "cm:font-semibold", children: r.amount }),
        /* @__PURE__ */ e("dt", { children: t("Expected") }),
        /* @__PURE__ */ e("dd", { children: r.expected ?? "—" }),
        /* @__PURE__ */ e("dt", { children: t("Sender") }),
        /* @__PURE__ */ a("dd", { children: [
          r.sender_name,
          r.sender_bank ? ` · ${r.sender_bank}` : ""
        ] }),
        /* @__PURE__ */ e("dt", { children: t("Transfer date") }),
        /* @__PURE__ */ e("dd", { children: P(r.transferred_at) }),
        r.method && /* @__PURE__ */ a(m, { children: [
          /* @__PURE__ */ e("dt", { children: t("Method") }),
          /* @__PURE__ */ e("dd", { children: r.method })
        ] }),
        r.destination && /* @__PURE__ */ a(m, { children: [
          /* @__PURE__ */ e("dt", { children: t("Destination") }),
          /* @__PURE__ */ e("dd", { children: [r.destination.bank, r.destination.number, r.destination.holder].filter(Boolean).join(" · ") || "—" })
        ] })
      ] }),
      r.note && /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line cm:text-sm cm:text-muted-foreground", children: r.note }),
      r.review_note && /* @__PURE__ */ a("p", { className: "cm:text-sm", children: [
        t("Rejection reason"),
        " · ",
        r.review_note
      ] }),
      r.proof_url ? /* @__PURE__ */ e(F, { url: r.proof_url, pdf: r.proof_is_pdf, alt: t("Transfer proof for :number", { number: r.order.number }) }) : /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No proof attached.") }),
      s && l && /* @__PURE__ */ a("label", { className: "cm:grid cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ e("span", { children: t("Reason sent to the customer") }),
        /* @__PURE__ */ e(j, { value: n.data.reason, maxLength: 255, onChange: (i) => n.setData("reason", i.target.value) }),
        n.errors.reason && /* @__PURE__ */ e("span", { role: "alert", className: "cm:text-destructive", children: n.errors.reason })
      ] }),
      s && !l && r.short && /* @__PURE__ */ a(N, { className: "cm:items-start", children: [
        /* @__PURE__ */ e("input", { type: "checkbox", checked: n.data.anyway, onChange: (i) => n.setData("anyway", i.currentTarget.checked) }),
        /* @__PURE__ */ e("span", { children: t("I confirm approval even though the transfer is below the expected amount.") })
      ] }),
      b && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: b }),
      /* @__PURE__ */ e(k, { children: s && l ? /* @__PURE__ */ a(m, { children: [
        /* @__PURE__ */ e(o, { type: "button", variant: "outline", onClick: () => u(!1), disabled: n.processing, children: t("Back") }),
        /* @__PURE__ */ e(o, { type: "button", variant: "destructive", onClick: () => v("reject"), disabled: n.processing || n.data.reason.trim() === "", children: t("Reject confirmation") })
      ] }) : s ? /* @__PURE__ */ a(m, { children: [
        /* @__PURE__ */ e(o, { type: "button", variant: "outline", onClick: () => u(!0), disabled: n.processing, children: t("Reject") }),
        /* @__PURE__ */ e(o, { type: "button", onClick: () => v("approve"), disabled: n.processing || r.short && !n.data.anyway, children: t("Approve") })
      ] }) : /* @__PURE__ */ e(o, { type: "button", variant: "outline", onClick: () => p(!1), children: t("Close") }) })
    ] })
  ] });
}
export {
  B as P,
  F as a
};
