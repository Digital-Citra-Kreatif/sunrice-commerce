import { R as p, i as S, j as a, c as T, b as e, t, F as l, a as F } from "./main-A0oUyx4Z.js";
function B({ confirmation: r }) {
  const { Button: s, Dialog: b, DialogTrigger: x, DialogContent: v, DialogFooter: y, DialogHeader: k, DialogTitle: w, DialogDescription: D, Label: N, Textarea: _ } = T, [j, c] = p.useState(!1), [d, m] = p.useState(!1), [u, h] = p.useState(""), n = S.useForm({ reason: "", anyway: !1 }), i = r.status === "submitted", C = (o) => {
    c(o), o && (m(!1), h(""), n.reset());
  }, f = (o) => {
    h(""), n.post(F(`commerce/confirmations/${r.id}/${o}`), {
      preserveScroll: !0,
      onSuccess: (R) => {
        const g = R.props.flash?.error;
        g ? h(g) : c(!1);
      }
    });
  };
  return /* @__PURE__ */ a(b, { open: j, onOpenChange: C, children: [
    /* @__PURE__ */ e(x, { asChild: !0, children: /* @__PURE__ */ e(s, { type: "button", size: "sm", variant: i ? "default" : "outline", children: i ? t("Review") : t("View") }) }),
    /* @__PURE__ */ a(v, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-xl", children: [
      /* @__PURE__ */ a(k, { children: [
        /* @__PURE__ */ e(w, { children: d ? t("Reject payment confirmation") : t("Payment confirmation") }),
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
        /* @__PURE__ */ e("dd", { children: r.transferred_at ?? "—" }),
        r.method && /* @__PURE__ */ a(l, { children: [
          /* @__PURE__ */ e("dt", { children: t("Method") }),
          /* @__PURE__ */ e("dd", { children: r.method })
        ] }),
        r.destination && /* @__PURE__ */ a(l, { children: [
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
      r.proof_url ? /* @__PURE__ */ e("a", { href: r.proof_url, target: "_blank", rel: "noopener noreferrer", className: "cm:text-sm cm:underline", children: r.proof_is_pdf ? t("Open PDF proof") : /* @__PURE__ */ e("img", { src: r.proof_url, alt: t("Transfer proof for :number", { number: r.order.number }), className: "cm:max-h-56 cm:w-full cm:rounded-md cm:border cm:object-contain" }) }) : /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No proof attached.") }),
      i && d && /* @__PURE__ */ a("label", { className: "cm:grid cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ e("span", { children: t("Reason sent to the customer") }),
        /* @__PURE__ */ e(_, { value: n.data.reason, maxLength: 255, onChange: (o) => n.setData("reason", o.target.value) }),
        n.errors.reason && /* @__PURE__ */ e("span", { role: "alert", className: "cm:text-destructive", children: n.errors.reason })
      ] }),
      i && !d && r.short && /* @__PURE__ */ a(N, { className: "cm:items-start", children: [
        /* @__PURE__ */ e("input", { type: "checkbox", checked: n.data.anyway, onChange: (o) => n.setData("anyway", o.currentTarget.checked) }),
        /* @__PURE__ */ e("span", { children: t("I confirm approval even though the transfer is below the expected amount.") })
      ] }),
      u && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: u }),
      /* @__PURE__ */ e(y, { children: i && d ? /* @__PURE__ */ a(l, { children: [
        /* @__PURE__ */ e(s, { type: "button", variant: "outline", onClick: () => m(!1), disabled: n.processing, children: t("Back") }),
        /* @__PURE__ */ e(s, { type: "button", variant: "destructive", onClick: () => f("reject"), disabled: n.processing || n.data.reason.trim() === "", children: t("Reject confirmation") })
      ] }) : i ? /* @__PURE__ */ a(l, { children: [
        /* @__PURE__ */ e(s, { type: "button", variant: "outline", onClick: () => m(!0), disabled: n.processing, children: t("Reject") }),
        /* @__PURE__ */ e(s, { type: "button", onClick: () => f("approve"), disabled: n.processing || r.short && !n.data.anyway, children: t("Approve") })
      ] }) : /* @__PURE__ */ e(s, { type: "button", variant: "outline", onClick: () => c(!1), children: t("Close") }) })
    ] })
  ] });
}
export {
  B as P
};
