import { D as H, G as O, H as ae, j as n, b as c, I as De, U as Pe, t as a, X as V, J as ze, L as Ae, N as Ee, O as Re, Q as je, i as Le, V as Be, W as Me, Y as Ue, Z as Fe } from "./main-CoJY6fjW.js";
import { u as He } from "./ConfirmDialog-BWUXEW6h.js";
const le = (t) => globalThis.Sunrice?.t?.(t) ?? t, re = [10, 25, 50, 100, 200];
function Oe(t, h = {}) {
  const l = { ...t, ...h }, g = {};
  l.search && (g.search = l.search);
  const p = Object.fromEntries(Object.entries(l.filters ?? {}).filter(([, T]) => T !== ""));
  return Object.keys(p).length > 0 && (g.filters = p), l.sort && (g.sort = (l.direction === "desc" ? "-" : "") + l.sort), l.perPage && (g.per_page = l.perPage), h.page && h.page > 1 && (g.page = h.page), g;
}
const Ve = 400;
function Ke(t, h) {
  const l = t.trim();
  return l === (h ?? "").trim() ? "none" : l === "" ? "now" : "later";
}
function se(t) {
  return t == null || t === "" ? "—" : typeof t == "boolean" ? le(t ? "Yes" : "No") : String(t);
}
const { router: K, Link: $e } = Le, Ge = Pe, Qe = Fe, $ = "__all", ie = 3;
function qe(t) {
  const {
    Input: h,
    Button: l,
    Card: g,
    Checkbox: p,
    Table: T,
    TableHeader: oe,
    TableBody: me,
    TableRow: I,
    TableHead: G,
    TableCell: D,
    Select: Q,
    SelectTrigger: X,
    SelectValue: Y,
    SelectContent: q,
    SelectItem: P,
    DropdownMenu: de,
    DropdownMenuTrigger: ue,
    DropdownMenuContent: he,
    DropdownMenuLabel: ge,
    DropdownMenuCheckboxItem: fe,
    Popover: be,
    PopoverTrigger: pe,
    PopoverContent: ve
  } = Ge, { meta: r, rows: i } = t, [y, z] = H(r.search ?? ""), [b, k] = H([]), J = t.visibleColumns !== void 0 && t.tableKey !== void 0, [N, ye] = H(t.visibleColumns), ke = Qe(t.tableKey ?? "commerce-table", J ? { columns: t.visibleColumns } : null), Ne = (e, s) => {
    const o = t.columns.map((m) => m.key).filter((m) => m === e ? s : (N ?? []).includes(m));
    o.length !== 0 && (ye(o), ke.setColumns(o));
  }, x = N ? t.columns.filter((e) => N.includes(e.key)) : t.columns, W = x.filter((e) => e.type === "badge" && t.mobileBadgeColumns?.includes(e.key)), C = (t.bulkActions ?? []).length > 0 && t.bulkUrl !== void 0, A = i.data.map((e) => e.id).filter((e) => e !== void 0), E = t.filters ?? [], Z = E.filter((e) => e.type !== "chip"), xe = Z.slice(0, ie), R = Z.slice(ie), j = (e) => (r.filters?.[e] ?? "") !== "", ee = R.filter((e) => j(e.key)).length, Ce = E.filter((e) => e.type === "chip" && j(e.key)), L = E.some((e) => j(e.key)) || !!r.search, B = O(r);
  B.current = r;
  const u = (e) => {
    k([]), K.get(window.location.pathname, Oe(B.current, e), { preserveState: !0, preserveScroll: !0, replace: !0, ...t.only ? { only: t.only } : {} });
  }, M = O(null), w = O(void 0), S = () => {
    clearTimeout(w.current), w.current = void 0;
  };
  ae(() => S, []), ae(() => {
    document.activeElement !== M.current && z(r.search ?? "");
  }, [r.search]);
  const U = (e) => {
    z(e), S();
    const s = Ke(e, B.current.search);
    s === "now" && u({ search: "" }), s === "later" && (w.current = setTimeout(() => {
      w.current = void 0, u({ search: e.trim() });
    }, Ve));
  }, ce = (e, s) => u({ filters: { ...r.filters, [e]: s === $ ? "" : s } }), we = (e) => u({ sort: e.key, direction: r.sort === e.key && r.direction === "asc" ? "desc" : "asc" }), [Se, _e] = He(), Te = async (e) => {
    e.confirm && !await Se(e.confirm, { confirmLabel: e.label, destructive: e.variant === "destructive" }) || K.post(t.bulkUrl, { action: e.key, ids: b }, { preserveScroll: !0, onSuccess: () => k([]) });
  }, te = (e, s) => /* @__PURE__ */ n(Q, { value: r.filters?.[e.key] || $, onValueChange: (o) => ce(e.key, o), children: [
    /* @__PURE__ */ c(X, { className: s, "aria-label": e.label, children: /* @__PURE__ */ c(Y, {}) }),
    /* @__PURE__ */ n(q, { children: [
      /* @__PURE__ */ c(P, { value: $, children: a(":filter: all", { filter: e.label }) }),
      e.options.filter((o) => o.value !== "").map((o) => /* @__PURE__ */ c(P, { value: o.value, children: o.label }, o.value))
    ] })
  ] }, e.key), Ie = x.length + (C ? 1 : 0);
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-4", children: [
    /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ n(
        "form",
        {
          className: "commerce-table-search cm:relative cm:w-full cm:max-w-xs",
          role: "search",
          onSubmit: (e) => {
            e.preventDefault(), S(), u({ search: y.trim() });
          },
          children: [
            /* @__PURE__ */ c(De, { className: "cm:pointer-events-none cm:absolute cm:top-1/2 cm:left-2.5 cm:size-4 cm:-translate-y-1/2 cm:text-muted-foreground" }),
            /* @__PURE__ */ c(
              h,
              {
                ref: M,
                type: "search",
                className: "commerce-table-search__input cm:pl-9 cm:pr-9",
                value: y,
                "aria-label": a("Search"),
                placeholder: t.searchPlaceholder ?? a("Search…"),
                onChange: (e) => U(e.target.value),
                onKeyDown: (e) => {
                  e.key === "Escape" && y !== "" && (e.preventDefault(), U(""));
                }
              }
            ),
            y !== "" && /* @__PURE__ */ c(
              "button",
              {
                type: "button",
                "aria-label": a("Clear search"),
                onClick: () => {
                  U(""), M.current?.focus();
                },
                className: "commerce-table-search__clear cm:absolute cm:top-1/2 cm:right-1.5 cm:inline-flex cm:size-7 cm:-translate-y-1/2 cm:items-center cm:justify-center cm:rounded-md cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-accent-foreground",
                children: /* @__PURE__ */ c(V, { className: "cm:size-4" })
              }
            )
          ]
        }
      ),
      Ce.map((e) => /* @__PURE__ */ n("span", { className: "commerce-table-chip cm:inline-flex cm:h-9 cm:items-center cm:gap-1 cm:rounded-md cm:border cm:bg-muted/60 cm:pr-1 cm:pl-3 cm:text-sm", children: [
        /* @__PURE__ */ n("span", { className: "cm:max-w-56 cm:truncate", children: [
          e.label,
          ": ",
          e.options.find((s) => s.value === r.filters?.[e.key])?.label ?? r.filters?.[e.key]
        ] }),
        /* @__PURE__ */ c(
          "button",
          {
            type: "button",
            "aria-label": a("Remove filter :filter", { filter: e.label }),
            onClick: () => ce(e.key, ""),
            className: "cm:inline-flex cm:size-7 cm:items-center cm:justify-center cm:rounded cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-accent-foreground",
            children: /* @__PURE__ */ c(V, { className: "cm:size-4" })
          }
        )
      ] }, e.key)),
      xe.map((e) => te(e, "cm:w-40")),
      R.length > 0 && /* @__PURE__ */ n(be, { children: [
        /* @__PURE__ */ c(pe, { asChild: !0, children: /* @__PURE__ */ n(l, { variant: "outline", children: [
          /* @__PURE__ */ c(ze, {}),
          " ",
          a("More filters"),
          ee > 0 ? ` (${ee})` : ""
        ] }) }),
        /* @__PURE__ */ c(ve, { align: "start", className: "cm:grid cm:w-80 cm:gap-2", children: R.map((e) => /* @__PURE__ */ n("label", { className: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: e.label }),
          te(e, "cm:w-full")
        ] }, e.key)) })
      ] }),
      L && /* @__PURE__ */ n(l, { variant: "ghost", onClick: () => {
        S(), z(""), u({ search: "", filters: {} });
      }, children: [
        /* @__PURE__ */ c(V, {}),
        " ",
        a("Clear")
      ] }),
      J && /* @__PURE__ */ n(de, { children: [
        /* @__PURE__ */ c(ue, { asChild: !0, children: /* @__PURE__ */ n(l, { variant: "outline", className: "cm:ml-auto", children: [
          /* @__PURE__ */ c(Ae, {}),
          " ",
          a("Columns")
        ] }) }),
        /* @__PURE__ */ n(he, { align: "end", children: [
          /* @__PURE__ */ c(ge, { children: a("Show columns") }),
          t.columns.map((e) => /* @__PURE__ */ c(
            fe,
            {
              checked: (N ?? []).includes(e.key),
              onSelect: (s) => s.preventDefault(),
              onCheckedChange: (s) => Ne(e.key, s),
              children: e.label
            },
            e.key
          ))
        ] })
      ] })
    ] }),
    C && b.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", role: "region", "aria-label": a("Bulk actions"), children: [
      /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: a(":count selected", { count: b.length }) }),
      t.bulkActions.map((e) => /* @__PURE__ */ c(l, { type: "button", size: "sm", variant: e.variant === "destructive" ? "destructive" : "outline", onClick: () => Te(e), children: e.label }, e.key))
    ] }),
    /* @__PURE__ */ n(g, { className: "cm:gap-0 cm:overflow-hidden cm:py-0", children: [
      /* @__PURE__ */ c("div", { className: "cm:overflow-x-auto", children: /* @__PURE__ */ n(T, { children: [
        /* @__PURE__ */ c(oe, { className: "cm:bg-muted/60", children: /* @__PURE__ */ n(I, { className: "cm:hover:bg-transparent", children: [
          C && /* @__PURE__ */ c(G, { className: "cm:w-8", children: /* @__PURE__ */ c(
            p,
            {
              "aria-label": a("Select all rows"),
              checked: A.length > 0 && b.length === A.length,
              onCheckedChange: (e) => k(e ? A : [])
            }
          ) }),
          x.map((e) => /* @__PURE__ */ c(G, { "aria-sort": r.sort === e.key ? r.direction === "asc" ? "ascending" : "descending" : void 0, children: e.sortable ? /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              onClick: () => we(e),
              className: "cm:-ml-2 cm:inline-flex cm:h-8 cm:items-center cm:gap-1 cm:rounded-md cm:px-2 cm:hover:bg-accent cm:hover:text-accent-foreground",
              children: [
                e.label,
                r.sort === e.key ? r.direction === "asc" ? /* @__PURE__ */ c(Ee, { className: "cm:size-3" }) : /* @__PURE__ */ c(Re, { className: "cm:size-3" }) : /* @__PURE__ */ c(je, { className: "cm:size-3 cm:opacity-40" })
              ]
            }
          ) : e.label }, e.key))
        ] }) }),
        /* @__PURE__ */ n(me, { children: [
          i.data.length === 0 && /* @__PURE__ */ c(I, { className: "cm:hover:bg-transparent", children: /* @__PURE__ */ n(D, { colSpan: Ie, className: "cm:h-24 cm:text-center cm:text-muted-foreground", children: [
            L ? a("Nothing matches.") : a("Nothing here yet."),
            !L && t.emptyAction && /* @__PURE__ */ c("div", { className: "cm:mt-3", children: t.emptyAction })
          ] }) }),
          i.data.map((e, s) => {
            const o = t.rowHref?.(e) ?? null, m = e.id, F = t.onRowClick ? () => t.onRowClick(e) : o ? () => K.visit(o) : void 0;
            return /* @__PURE__ */ n(
              I,
              {
                "data-state": m !== void 0 && b.includes(m) ? "selected" : void 0,
                className: [F ? "cm:cursor-pointer" : "", t.rowClassName?.(e) ?? ""].join(" ").trim() || void 0,
                onClick: F ? (d) => {
                  d.target.closest('a, button, input, label, [role="checkbox"]') || F();
                } : void 0,
                children: [
                  C && /* @__PURE__ */ c(D, { children: m !== void 0 && /* @__PURE__ */ c(
                    p,
                    {
                      "aria-label": a("Select row"),
                      checked: b.includes(m),
                      onCheckedChange: (d) => k((v) => d ? [...v, m] : v.filter((_) => _ !== m))
                    }
                  ) }),
                  x.map((d, v) => {
                    const _ = t.renderCell?.(e, d), ne = _ === void 0 ? se(e[d.key]) : _;
                    return /* @__PURE__ */ n(D, { className: d.wrap ? "cm:min-w-44 cm:max-w-72 cm:whitespace-normal" : "cm:whitespace-nowrap", children: [
                      o && v === 0 ? /* @__PURE__ */ c($e, { href: o, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: ne }) : ne,
                      v === 0 && W.some((f) => f.key !== d.key && e[f.key] != null) && /* @__PURE__ */ c("div", { "aria-hidden": "true", "data-mobile-badges": !0, className: "cm:mt-1 cm:flex cm:max-w-48 cm:flex-wrap cm:gap-1 cm:md:hidden", children: W.map((f) => f.key !== d.key && e[f.key] != null && /* @__PURE__ */ c(Be, { children: t.renderCell?.(e, f) ?? se(e[f.key]) }, f.key)) })
                    ] }, d.key);
                  })
                ]
              },
              String(m ?? s)
            );
          })
        ] })
      ] }) }),
      /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-4 cm:border-t cm:px-6 cm:py-3 cm:text-sm cm:text-muted-foreground", children: [
        /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:gap-4", children: [
          /* @__PURE__ */ c("span", { children: i.total === 0 ? a("No rows") : a(":from–:to of :total", { from: i.from, to: i.to, total: i.total }) }),
          i.total > re[0] && /* @__PURE__ */ n(Q, { value: String(r.perPage), onValueChange: (e) => u({ perPage: Number(e) }), children: [
            /* @__PURE__ */ c(X, { className: "cm:h-8 cm:w-auto", "aria-label": a("Rows per page"), children: /* @__PURE__ */ c(Y, {}) }),
            /* @__PURE__ */ c(q, { children: re.map((e) => /* @__PURE__ */ c(P, { value: String(e), children: a(":count per page", { count: e }) }, e)) })
          ] })
        ] }),
        i.last_page > 1 && /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
          /* @__PURE__ */ c("span", { children: a("Page :page of :pages", { page: i.current_page, pages: i.last_page }) }),
          /* @__PURE__ */ c(
            l,
            {
              type: "button",
              variant: "outline",
              size: "icon",
              className: "cm:size-8",
              "aria-label": a("Previous page"),
              disabled: i.current_page <= 1,
              onClick: () => u({ page: i.current_page - 1 }),
              children: /* @__PURE__ */ c(Me, {})
            }
          ),
          /* @__PURE__ */ c(
            l,
            {
              type: "button",
              variant: "outline",
              size: "icon",
              className: "cm:size-8",
              "aria-label": a("Next page"),
              disabled: i.current_page >= i.last_page,
              onClick: () => u({ page: i.current_page + 1 }),
              children: /* @__PURE__ */ c(Ue, {})
            }
          )
        ] })
      ] })
    ] }),
    _e
  ] });
}
export {
  qe as D,
  Oe as t
};
