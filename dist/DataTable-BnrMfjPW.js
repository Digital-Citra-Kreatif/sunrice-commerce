import { z as L, j as a, b as c, A as ke, U as ye, t as l, B as Ne, X as we, D as Ce, G as xe, H as Se, I as Ie, i as Te, J as Pe, L as De, N as _e, O as Ae } from "./main-D98rNy4H.js";
import { u as ze } from "./ConfirmDialog-DgXatX0w.js";
const J = (t) => globalThis.Sunrice?.t?.(t) ?? t, Q = [10, 25, 50, 100, 200];
function Le(t, f = {}) {
  const s = { ...t, ...f }, h = {};
  s.search && (h.search = s.search);
  const p = Object.fromEntries(Object.entries(s.filters ?? {}).filter(([, x]) => x !== ""));
  return Object.keys(p).length > 0 && (h.filters = p), s.sort && (h.sort = (s.direction === "desc" ? "-" : "") + s.sort), s.perPage && (h.per_page = s.perPage), f.page && f.page > 1 && (h.page = f.page), h;
}
function Y(t) {
  return t == null || t === "" ? "—" : typeof t == "boolean" ? J(t ? "Yes" : "No") : String(t);
}
const { router: B, Link: Be } = Te, je = ye, Me = Ae, j = "__all", W = 3;
function Ee(t) {
  const {
    Input: f,
    Button: s,
    Card: h,
    Checkbox: p,
    Table: x,
    TableHeader: Z,
    TableBody: ee,
    TableRow: S,
    TableHead: M,
    TableCell: I,
    Select: R,
    SelectTrigger: U,
    SelectValue: E,
    SelectContent: F,
    SelectItem: T,
    DropdownMenu: ce,
    DropdownMenuTrigger: te,
    DropdownMenuContent: ae,
    DropdownMenuLabel: le,
    DropdownMenuCheckboxItem: ne,
    Popover: re,
    PopoverTrigger: se,
    PopoverContent: ie
  } = je, { meta: i, rows: n } = t, [H, O] = L(i.search ?? ""), [b, k] = L([]), V = t.visibleColumns !== void 0 && t.tableKey !== void 0, [y, oe] = L(t.visibleColumns), me = Me(t.tableKey ?? "commerce-table", V ? { columns: t.visibleColumns } : null), de = (e, o) => {
    const r = t.columns.map((m) => m.key).filter((m) => m === e ? o : (y ?? []).includes(m));
    r.length !== 0 && (oe(r), me.setColumns(r));
  }, N = y ? t.columns.filter((e) => y.includes(e.key)) : t.columns, $ = N.filter((e) => e.type === "badge" && t.mobileBadgeColumns?.includes(e.key)), w = (t.bulkActions ?? []).length > 0 && t.bulkUrl !== void 0, P = n.data.map((e) => e.id).filter((e) => e !== void 0), D = t.filters ?? [], he = D.slice(0, W), _ = D.slice(W), G = (e) => (i.filters?.[e] ?? "") !== "", K = _.filter((e) => G(e.key)).length, A = D.some((e) => G(e.key)) || !!i.search, g = (e) => {
    k([]), B.get(window.location.pathname, Le(i, e), { preserveState: !0, preserveScroll: !0, replace: !0 });
  }, ue = (e, o) => g({ filters: { ...i.filters, [e]: o === j ? "" : o } }), ge = (e) => g({ sort: e.key, direction: i.sort === e.key && i.direction === "asc" ? "desc" : "asc" }), [fe, be] = ze(), pe = async (e) => {
    e.confirm && !await fe(e.confirm, { confirmLabel: e.label, destructive: e.variant === "destructive" }) || B.post(t.bulkUrl, { action: e.key, ids: b }, { preserveScroll: !0, onSuccess: () => k([]) });
  }, X = (e, o) => /* @__PURE__ */ a(R, { value: i.filters?.[e.key] || j, onValueChange: (r) => ue(e.key, r), children: [
    /* @__PURE__ */ c(U, { className: o, "aria-label": e.label, children: /* @__PURE__ */ c(E, {}) }),
    /* @__PURE__ */ a(F, { children: [
      /* @__PURE__ */ c(T, { value: j, children: l(":filter: all", { filter: e.label }) }),
      e.options.filter((r) => r.value !== "").map((r) => /* @__PURE__ */ c(T, { value: r.value, children: r.label }, r.value))
    ] })
  ] }, e.key), ve = N.length + (w ? 1 : 0);
  return /* @__PURE__ */ a("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-4", children: [
    /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ a("form", { className: "cm:relative cm:w-full cm:max-w-xs", role: "search", onSubmit: (e) => {
        e.preventDefault(), g({ search: H });
      }, children: [
        /* @__PURE__ */ c(ke, { className: "cm:pointer-events-none cm:absolute cm:top-1/2 cm:left-2.5 cm:size-4 cm:-translate-y-1/2 cm:text-muted-foreground" }),
        /* @__PURE__ */ c(
          f,
          {
            type: "search",
            className: "cm:pl-9",
            value: H,
            "aria-label": l("Search"),
            placeholder: t.searchPlaceholder ?? l("Search…"),
            onChange: (e) => O(e.target.value)
          }
        )
      ] }),
      he.map((e) => X(e, "cm:w-40")),
      _.length > 0 && /* @__PURE__ */ a(re, { children: [
        /* @__PURE__ */ c(se, { asChild: !0, children: /* @__PURE__ */ a(s, { variant: "outline", children: [
          /* @__PURE__ */ c(Ne, {}),
          " ",
          l("More filters"),
          K > 0 ? ` (${K})` : ""
        ] }) }),
        /* @__PURE__ */ c(ie, { align: "start", className: "cm:grid cm:w-80 cm:gap-2", children: _.map((e) => /* @__PURE__ */ a("label", { className: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: e.label }),
          X(e, "cm:w-full")
        ] }, e.key)) })
      ] }),
      A && /* @__PURE__ */ a(s, { variant: "ghost", onClick: () => {
        O(""), g({ search: "", filters: {} });
      }, children: [
        /* @__PURE__ */ c(we, {}),
        " ",
        l("Clear")
      ] }),
      V && /* @__PURE__ */ a(ce, { children: [
        /* @__PURE__ */ c(te, { asChild: !0, children: /* @__PURE__ */ a(s, { variant: "outline", className: "cm:ml-auto", children: [
          /* @__PURE__ */ c(Ce, {}),
          " ",
          l("Columns")
        ] }) }),
        /* @__PURE__ */ a(ae, { align: "end", children: [
          /* @__PURE__ */ c(le, { children: l("Show columns") }),
          t.columns.map((e) => /* @__PURE__ */ c(
            ne,
            {
              checked: (y ?? []).includes(e.key),
              onSelect: (o) => o.preventDefault(),
              onCheckedChange: (o) => de(e.key, o),
              children: e.label
            },
            e.key
          ))
        ] })
      ] })
    ] }),
    w && b.length > 0 && /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", role: "region", "aria-label": l("Bulk actions"), children: [
      /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: l(":count selected", { count: b.length }) }),
      t.bulkActions.map((e) => /* @__PURE__ */ c(s, { type: "button", size: "sm", variant: e.variant === "destructive" ? "destructive" : "outline", onClick: () => pe(e), children: e.label }, e.key))
    ] }),
    /* @__PURE__ */ a(h, { className: "cm:gap-0 cm:overflow-hidden cm:py-0", children: [
      /* @__PURE__ */ c("div", { className: "cm:overflow-x-auto", children: /* @__PURE__ */ a(x, { children: [
        /* @__PURE__ */ c(Z, { className: "cm:bg-muted/60", children: /* @__PURE__ */ a(S, { className: "cm:hover:bg-transparent", children: [
          w && /* @__PURE__ */ c(M, { className: "cm:w-8", children: /* @__PURE__ */ c(
            p,
            {
              "aria-label": l("Select all rows"),
              checked: P.length > 0 && b.length === P.length,
              onCheckedChange: (e) => k(e ? P : [])
            }
          ) }),
          N.map((e) => /* @__PURE__ */ c(M, { "aria-sort": i.sort === e.key ? i.direction === "asc" ? "ascending" : "descending" : void 0, children: e.sortable ? /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              onClick: () => ge(e),
              className: "cm:-ml-2 cm:inline-flex cm:h-8 cm:items-center cm:gap-1 cm:rounded-md cm:px-2 cm:hover:bg-accent cm:hover:text-accent-foreground",
              children: [
                e.label,
                i.sort === e.key ? i.direction === "asc" ? /* @__PURE__ */ c(xe, { className: "cm:size-3" }) : /* @__PURE__ */ c(Se, { className: "cm:size-3" }) : /* @__PURE__ */ c(Ie, { className: "cm:size-3 cm:opacity-40" })
              ]
            }
          ) : e.label }, e.key))
        ] }) }),
        /* @__PURE__ */ a(ee, { children: [
          n.data.length === 0 && /* @__PURE__ */ c(S, { className: "cm:hover:bg-transparent", children: /* @__PURE__ */ a(I, { colSpan: ve, className: "cm:h-24 cm:text-center cm:text-muted-foreground", children: [
            A ? l("Nothing matches.") : l("Nothing here yet."),
            !A && t.emptyAction && /* @__PURE__ */ c("div", { className: "cm:mt-3", children: t.emptyAction })
          ] }) }),
          n.data.map((e, o) => {
            const r = t.rowHref?.(e) ?? null, m = e.id, z = t.onRowClick ? () => t.onRowClick(e) : r ? () => B.visit(r) : void 0;
            return /* @__PURE__ */ a(
              S,
              {
                "data-state": m !== void 0 && b.includes(m) ? "selected" : void 0,
                className: z ? "cm:cursor-pointer" : void 0,
                onClick: z ? (d) => {
                  d.target.closest('a, button, input, label, [role="checkbox"]') || z();
                } : void 0,
                children: [
                  w && /* @__PURE__ */ c(I, { children: m !== void 0 && /* @__PURE__ */ c(
                    p,
                    {
                      "aria-label": l("Select row"),
                      checked: b.includes(m),
                      onCheckedChange: (d) => k((v) => d ? [...v, m] : v.filter((C) => C !== m))
                    }
                  ) }),
                  N.map((d, v) => {
                    const C = t.renderCell?.(e, d), q = C === void 0 ? Y(e[d.key]) : C;
                    return /* @__PURE__ */ a(I, { className: d.wrap ? "cm:min-w-44 cm:max-w-72 cm:whitespace-normal" : "cm:whitespace-nowrap", children: [
                      r && v === 0 ? /* @__PURE__ */ c(Be, { href: r, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: q }) : q,
                      v === 0 && $.some((u) => u.key !== d.key && e[u.key] != null) && /* @__PURE__ */ c("div", { "aria-hidden": "true", "data-mobile-badges": !0, className: "cm:mt-1 cm:flex cm:max-w-48 cm:flex-wrap cm:gap-1 cm:md:hidden", children: $.map((u) => u.key !== d.key && e[u.key] != null && /* @__PURE__ */ c(Pe, { children: t.renderCell?.(e, u) ?? Y(e[u.key]) }, u.key)) })
                    ] }, d.key);
                  })
                ]
              },
              String(m ?? o)
            );
          })
        ] })
      ] }) }),
      /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-4 cm:border-t cm:px-6 cm:py-3 cm:text-sm cm:text-muted-foreground", children: [
        /* @__PURE__ */ a("div", { className: "cm:flex cm:items-center cm:gap-4", children: [
          /* @__PURE__ */ c("span", { children: n.total === 0 ? l("No rows") : l(":from–:to of :total", { from: n.from, to: n.to, total: n.total }) }),
          n.total > Q[0] && /* @__PURE__ */ a(R, { value: String(i.perPage), onValueChange: (e) => g({ perPage: Number(e) }), children: [
            /* @__PURE__ */ c(U, { className: "cm:h-8 cm:w-auto", "aria-label": l("Rows per page"), children: /* @__PURE__ */ c(E, {}) }),
            /* @__PURE__ */ c(F, { children: Q.map((e) => /* @__PURE__ */ c(T, { value: String(e), children: l(":count per page", { count: e }) }, e)) })
          ] })
        ] }),
        n.last_page > 1 && /* @__PURE__ */ a("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
          /* @__PURE__ */ c("span", { children: l("Page :page of :pages", { page: n.current_page, pages: n.last_page }) }),
          /* @__PURE__ */ c(
            s,
            {
              type: "button",
              variant: "outline",
              size: "icon",
              className: "cm:size-8",
              "aria-label": l("Previous page"),
              disabled: n.current_page <= 1,
              onClick: () => g({ page: n.current_page - 1 }),
              children: /* @__PURE__ */ c(De, {})
            }
          ),
          /* @__PURE__ */ c(
            s,
            {
              type: "button",
              variant: "outline",
              size: "icon",
              className: "cm:size-8",
              "aria-label": l("Next page"),
              disabled: n.current_page >= n.last_page,
              onClick: () => g({ page: n.current_page + 1 }),
              children: /* @__PURE__ */ c(_e, {})
            }
          )
        ] })
      ] })
    ] }),
    be
  ] });
}
export {
  Ee as D
};
