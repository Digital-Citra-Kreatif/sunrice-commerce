import { H, I as O, J as le, j as n, b as c, L as Pe, U as ze, t as a, X as $, N as Ae, O as Be, Q as Ee, V as Re, W as je, i as Le, Y as Me, Z as Ue, _ as Fe, $ as He } from "./main-B6uoSx0S.js";
import { d as Oe } from "./orderBadges-D7bCVwSq.js";
import { u as $e } from "./ConfirmDialog-BEjvqenx.js";
const re = (t) => globalThis.Sunrice?.t?.(t) ?? t, se = [10, 25, 50, 100, 200];
function Ve(t, g = {}) {
  const l = { ...t, ...g }, f = {};
  l.search && (f.search = l.search);
  const p = Object.fromEntries(Object.entries(l.filters ?? {}).filter(([, T]) => T !== ""));
  return Object.keys(p).length > 0 && (f.filters = p), l.sort && (f.sort = (l.direction === "desc" ? "-" : "") + l.sort), l.perPage && (f.per_page = l.perPage), g.page && g.page > 1 && (f.page = g.page), f;
}
const Ke = 400;
function Qe(t, g) {
  const l = t.trim();
  return l === (g ?? "").trim() ? "none" : l === "" ? "now" : "later";
}
function V(t) {
  return t == null || t === "" ? "—" : typeof t == "boolean" ? re(t ? "Yes" : "No") : String(t);
}
const { router: K, Link: Xe } = Le, Ye = ze, qe = He, Q = "__all", ie = 3;
function Ze(t) {
  const {
    Input: g,
    Button: l,
    Card: f,
    Checkbox: p,
    Table: T,
    TableHeader: oe,
    TableBody: me,
    TableRow: I,
    TableHead: X,
    TableCell: D,
    Select: Y,
    SelectTrigger: q,
    SelectValue: G,
    SelectContent: J,
    SelectItem: P,
    DropdownMenu: de,
    DropdownMenuTrigger: ue,
    DropdownMenuContent: he,
    DropdownMenuLabel: ge,
    DropdownMenuCheckboxItem: fe,
    Popover: be,
    PopoverTrigger: pe,
    PopoverContent: ve
  } = Ye, { meta: r, rows: i } = t, [y, z] = H(r.search ?? ""), [b, k] = H([]), W = t.visibleColumns !== void 0 && t.tableKey !== void 0, [x, ye] = H(t.visibleColumns), ke = qe(t.tableKey ?? "commerce-table", W ? { columns: t.visibleColumns } : null), xe = (e, s) => {
    const o = t.columns.map((m) => m.key).filter((m) => m === e ? s : (x ?? []).includes(m));
    o.length !== 0 && (ye(o), ke.setColumns(o));
  }, N = x ? t.columns.filter((e) => x.includes(e.key)) : t.columns, Ne = N.filter((e) => e.type === "badge" && t.mobileBadgeColumns?.includes(e.key)), C = (t.bulkActions ?? []).length > 0 && t.bulkUrl !== void 0, A = i.data.map((e) => e.id).filter((e) => e !== void 0), B = t.filters ?? [], Z = B.filter((e) => e.type !== "chip"), Ce = Z.slice(0, ie), E = Z.slice(ie), R = (e) => (r.filters?.[e] ?? "") !== "", ee = E.filter((e) => R(e.key)).length, we = B.filter((e) => e.type === "chip" && R(e.key)), j = B.some((e) => R(e.key)) || !!r.search, L = O(r);
  L.current = r;
  const u = (e) => {
    k([]), K.get(window.location.pathname, Ve(L.current, e), { preserveState: !0, preserveScroll: !0, replace: !0, ...t.only ? { only: t.only } : {} });
  }, M = O(null), w = O(void 0), S = () => {
    clearTimeout(w.current), w.current = void 0;
  };
  le(() => S, []), le(() => {
    document.activeElement !== M.current && z(r.search ?? "");
  }, [r.search]);
  const U = (e) => {
    z(e), S();
    const s = Qe(e, L.current.search);
    s === "now" && u({ search: "" }), s === "later" && (w.current = setTimeout(() => {
      w.current = void 0, u({ search: e.trim() });
    }, Ke));
  }, ce = (e, s) => u({ filters: { ...r.filters, [e]: s === Q ? "" : s } }), Se = (e) => u({ sort: e.key, direction: r.sort === e.key && r.direction === "asc" ? "desc" : "asc" }), [_e, Te] = $e(), Ie = async (e) => {
    e.confirm && !await _e(e.confirm, { confirmLabel: e.label, destructive: e.variant === "destructive" }) || K.post(t.bulkUrl, { action: e.key, ids: b }, { preserveScroll: !0, onSuccess: () => k([]) });
  }, te = (e, s) => /* @__PURE__ */ n(Y, { value: r.filters?.[e.key] || Q, onValueChange: (o) => ce(e.key, o), children: [
    /* @__PURE__ */ c(q, { className: s, "aria-label": e.label, children: /* @__PURE__ */ c(G, {}) }),
    /* @__PURE__ */ n(J, { children: [
      /* @__PURE__ */ c(P, { value: Q, children: a(":filter: all", { filter: e.label }) }),
      e.options.filter((o) => o.value !== "").map((o) => /* @__PURE__ */ c(P, { value: o.value, children: o.label }, o.value))
    ] })
  ] }, e.key), De = N.length + (C ? 1 : 0);
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-4", children: [
    /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ n(
        "form",
        {
          className: "commerce-table-search cm:relative cm:w-full cm:max-w-xs cm:sm:w-auto cm:sm:flex-[1_1_12rem]",
          role: "search",
          onSubmit: (e) => {
            e.preventDefault(), S(), u({ search: y.trim() });
          },
          children: [
            /* @__PURE__ */ c(Pe, { className: "cm:pointer-events-none cm:absolute cm:top-1/2 cm:left-2.5 cm:size-4 cm:-translate-y-1/2 cm:text-muted-foreground" }),
            /* @__PURE__ */ c(
              g,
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
                children: /* @__PURE__ */ c($, { className: "cm:size-4" })
              }
            )
          ]
        }
      ),
      we.map((e) => /* @__PURE__ */ n("span", { className: "commerce-table-chip cm:inline-flex cm:h-9 cm:items-center cm:gap-1 cm:rounded-md cm:border cm:bg-muted/60 cm:pr-1 cm:pl-3 cm:text-sm", children: [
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
            children: /* @__PURE__ */ c($, { className: "cm:size-4" })
          }
        )
      ] }, e.key)),
      Ce.map((e) => te(e, "cm:w-40")),
      E.length > 0 && /* @__PURE__ */ n(be, { children: [
        /* @__PURE__ */ c(pe, { asChild: !0, children: /* @__PURE__ */ n(l, { variant: "outline", children: [
          /* @__PURE__ */ c(Ae, {}),
          " ",
          a("More filters"),
          ee > 0 ? ` (${ee})` : ""
        ] }) }),
        /* @__PURE__ */ c(ve, { align: "start", className: "cm:grid cm:w-80 cm:gap-2", children: E.map((e) => /* @__PURE__ */ n("label", { className: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: e.label }),
          te(e, "cm:w-full")
        ] }, e.key)) })
      ] }),
      j && /* @__PURE__ */ n(l, { variant: "ghost", onClick: () => {
        S(), z(""), u({ search: "", filters: {} });
      }, children: [
        /* @__PURE__ */ c($, {}),
        " ",
        a("Clear")
      ] }),
      W && /* @__PURE__ */ n(de, { children: [
        /* @__PURE__ */ c(ue, { asChild: !0, children: /* @__PURE__ */ n(l, { variant: "outline", className: "cm:ml-auto", children: [
          /* @__PURE__ */ c(Be, {}),
          " ",
          a("Columns")
        ] }) }),
        /* @__PURE__ */ n(he, { align: "end", children: [
          /* @__PURE__ */ c(ge, { children: a("Show columns") }),
          t.columns.map((e) => /* @__PURE__ */ c(
            fe,
            {
              checked: (x ?? []).includes(e.key),
              onSelect: (s) => s.preventDefault(),
              onCheckedChange: (s) => xe(e.key, s),
              children: e.label
            },
            e.key
          ))
        ] })
      ] })
    ] }),
    C && b.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", role: "region", "aria-label": a("Bulk actions"), children: [
      /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: a(":count selected", { count: b.length }) }),
      t.bulkActions.map((e) => /* @__PURE__ */ c(l, { type: "button", size: "sm", variant: e.variant === "destructive" ? "destructive" : "outline", onClick: () => Ie(e), children: e.label }, e.key))
    ] }),
    /* @__PURE__ */ n(f, { className: "cm:gap-0 cm:overflow-hidden cm:py-0", children: [
      /* @__PURE__ */ c("div", { className: "cm:overflow-x-auto", children: /* @__PURE__ */ n(T, { children: [
        /* @__PURE__ */ c(oe, { className: "cm:bg-muted/60", children: /* @__PURE__ */ n(I, { className: "cm:hover:bg-transparent", children: [
          C && /* @__PURE__ */ c(X, { className: "cm:w-8", children: /* @__PURE__ */ c(
            p,
            {
              "aria-label": a("Select all rows"),
              checked: A.length > 0 && b.length === A.length,
              onCheckedChange: (e) => k(e ? A : [])
            }
          ) }),
          N.map((e) => /* @__PURE__ */ c(X, { "aria-sort": r.sort === e.key ? r.direction === "asc" ? "ascending" : "descending" : void 0, children: e.sortable ? /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              onClick: () => Se(e),
              className: "cm:-ml-2 cm:inline-flex cm:h-8 cm:items-center cm:gap-1 cm:rounded-md cm:px-2 cm:hover:bg-accent cm:hover:text-accent-foreground",
              children: [
                e.label,
                r.sort === e.key ? r.direction === "asc" ? /* @__PURE__ */ c(Ee, { className: "cm:size-3" }) : /* @__PURE__ */ c(Re, { className: "cm:size-3" }) : /* @__PURE__ */ c(je, { className: "cm:size-3 cm:opacity-40" })
              ]
            }
          ) : e.label }, e.key))
        ] }) }),
        /* @__PURE__ */ n(me, { children: [
          i.data.length === 0 && /* @__PURE__ */ c(I, { className: "cm:hover:bg-transparent", children: /* @__PURE__ */ n(D, { colSpan: De, className: "cm:h-24 cm:text-center cm:text-muted-foreground", children: [
            j ? a("Nothing matches.") : a("Nothing here yet."),
            !j && t.emptyAction && /* @__PURE__ */ c("div", { className: "cm:mt-3", children: t.emptyAction })
          ] }) }),
          i.data.map((e, s) => {
            const o = t.rowHref?.(e) ?? null, m = e.id, F = t.onRowClick ? () => t.onRowClick(e) : o ? () => K.visit(o) : void 0;
            return /* @__PURE__ */ n(
              I,
              {
                "data-state": m !== void 0 && b.includes(m) ? "selected" : void 0,
                className: [F ? "cm:cursor-pointer" : "", t.rowClassName?.(e) ?? ""].join(" ").trim() || void 0,
                onClick: F ? (h) => {
                  h.target.closest('a, button, input, label, [role="checkbox"]') || F();
                } : void 0,
                children: [
                  C && /* @__PURE__ */ c(D, { children: m !== void 0 && /* @__PURE__ */ c(
                    p,
                    {
                      "aria-label": a("Select row"),
                      checked: b.includes(m),
                      onCheckedChange: (h) => k((v) => h ? [...v, m] : v.filter((_) => _ !== m))
                    }
                  ) }),
                  N.map((h, v) => {
                    const _ = t.renderCell?.(e, h), ne = _ === void 0 ? V(e[h.key]) : _;
                    return /* @__PURE__ */ n(D, { className: h.wrap ? "cm:min-w-44 cm:max-w-72 cm:whitespace-normal" : "cm:whitespace-nowrap", children: [
                      o && v === 0 ? /* @__PURE__ */ c(Xe, { href: o, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: ne }) : ne,
                      v === 0 && (() => {
                        const ae = Oe(Ne.filter((d) => d.key !== h.key && e[d.key] != null && !(t.mobileBadgeSkip?.[d.key] !== void 0 && e[`${d.key}_raw`] === t.mobileBadgeSkip[d.key])), (d) => V(e[d.key]));
                        return ae.length > 0 && /* @__PURE__ */ c("div", { "aria-hidden": "true", "data-mobile-badges": !0, className: "cm:mt-1 cm:flex cm:max-w-48 cm:flex-wrap cm:gap-1 cm:md:hidden", children: ae.map((d) => /* @__PURE__ */ c(Me, { children: t.renderCell?.(e, d) ?? V(e[d.key]) }, d.key)) });
                      })()
                    ] }, h.key);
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
          i.total > se[0] && /* @__PURE__ */ n(Y, { value: String(r.perPage), onValueChange: (e) => u({ perPage: Number(e) }), children: [
            /* @__PURE__ */ c(q, { className: "cm:h-8 cm:w-auto", "aria-label": a("Rows per page"), children: /* @__PURE__ */ c(G, {}) }),
            /* @__PURE__ */ c(J, { children: se.map((e) => /* @__PURE__ */ c(P, { value: String(e), children: a(":count per page", { count: e }) }, e)) })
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
              children: /* @__PURE__ */ c(Ue, {})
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
              children: /* @__PURE__ */ c(Fe, {})
            }
          )
        ] })
      ] })
    ] }),
    Te
  ] });
}
export {
  Ze as D,
  Ve as t
};
