import { O as X, Q as Y, U as ge, g as je, j as n, c, V as Le, W as Ue, t as a, X as q, Y as Oe, Z as Fe, h as y, _ as He, $ as $e, a0 as Ve, i as Ke, a1 as Qe, a2 as Xe, a3 as Ye, a4 as qe, a5 as Ge } from "./main-BpGCN7dO.js";
import { d as We } from "./orderBadges-D7bCVwSq.js";
import { S as Ze } from "./StoreTimeNote-BD7iPBNA.js";
const fe = (t) => globalThis.Sunrice?.t?.(t) ?? t, be = [10, 25, 50, 100, 200];
function Je(t, g = {}) {
  const l = { ...t, ...g }, f = {};
  l.search && (f.search = l.search);
  const p = Object.fromEntries(Object.entries(l.filters ?? {}).filter(([, D]) => D !== ""));
  return Object.keys(p).length > 0 && (f.filters = p), l.sort && (f.sort = (l.direction === "desc" ? "-" : "") + l.sort), l.perPage && (f.per_page = l.perPage), g.page && g.page > 1 && (f.page = g.page), f;
}
const ec = 400;
function cc(t, g) {
  const l = t.trim();
  return l === (g ?? "").trim() ? "none" : l === "" ? "now" : "later";
}
function z(t) {
  return t == null || t === "" ? "—" : typeof t == "boolean" ? fe(t ? "Yes" : "No") : String(t);
}
const { router: G, Link: pe } = Ke, tc = Ue, nc = Ge, W = "__all", ve = 3;
function sc(t) {
  const {
    Input: g,
    Button: l,
    Card: f,
    Checkbox: p,
    Table: D,
    TableHeader: ye,
    TableBody: ke,
    TableRow: P,
    TableHead: A,
    TableCell: k,
    Select: Z,
    SelectTrigger: J,
    SelectValue: ee,
    SelectContent: ce,
    SelectItem: M,
    DropdownMenu: te,
    DropdownMenuTrigger: ne,
    DropdownMenuContent: ae,
    DropdownMenuLabel: Ne,
    DropdownMenuCheckboxItem: Ce,
    DropdownMenuItem: le,
    Popover: xe,
    PopoverTrigger: we,
    PopoverContent: Se
  } = tc, { meta: s, rows: o } = t, [N, B] = X(s.search ?? ""), [b, C] = X([]), re = t.visibleColumns !== void 0 && t.tableKey !== void 0, [x, _e] = X(t.visibleColumns), Te = nc(t.tableKey ?? "commerce-table", re ? { columns: t.visibleColumns } : null), Ie = (e, r) => {
    const m = t.columns.map((d) => d.key).filter((d) => d === e ? r : (x ?? []).includes(d));
    m.length !== 0 && (_e(m), Te.setColumns(m));
  }, w = x ? t.columns.filter((e) => x.includes(e.key)) : t.columns, ze = w.filter((e) => e.type === "badge" && t.mobileBadgeColumns?.includes(e.key)), S = (t.bulkActions ?? []).length > 0 && t.bulkUrl !== void 0, E = o.data.map((e) => e.id).filter((e) => e !== void 0), R = t.filters ?? [], se = R.filter((e) => e.type !== "chip"), De = se.slice(0, ve), j = se.slice(ve), L = (e) => (s.filters?.[e] ?? "") !== "", ie = j.filter((e) => L(e.key)).length, Pe = R.filter((e) => e.type === "chip" && L(e.key)), U = R.some((e) => L(e.key)) || !!s.search, O = Y(s);
  O.current = s;
  const u = (e) => {
    C([]), G.get(window.location.pathname, Je(O.current, e), { preserveState: !0, preserveScroll: !0, replace: !0, ...t.only ? { only: t.only } : {} });
  }, F = Y(null), _ = Y(void 0), T = () => {
    clearTimeout(_.current), _.current = void 0;
  };
  ge(() => T, []), ge(() => {
    document.activeElement !== F.current && B(s.search ?? "");
  }, [s.search]);
  const H = (e) => {
    B(e), T();
    const r = cc(e, O.current.search);
    r === "now" && u({ search: "" }), r === "later" && (_.current = setTimeout(() => {
      _.current = void 0, u({ search: e.trim() });
    }, ec));
  }, oe = (e, r) => u({ filters: { ...s.filters, [e]: r === W ? "" : r } }), Ae = (e) => u({ sort: e.key, direction: s.sort === e.key && s.direction === "asc" ? "desc" : "asc" }), [Me, Be] = je(), Ee = async (e) => {
    e.confirm && !await Me(e.confirm, { confirmLabel: e.label, destructive: e.variant === "destructive" }) || G.post(t.bulkUrl, { action: e.key, ids: b }, { preserveScroll: !0, onSuccess: () => C([]) });
  }, me = (e, r) => /* @__PURE__ */ n(Z, { value: s.filters?.[e.key] || W, onValueChange: (m) => oe(e.key, m), children: [
    /* @__PURE__ */ c(J, { className: r, "aria-label": e.label, children: /* @__PURE__ */ c(ee, {}) }),
    /* @__PURE__ */ n(ce, { children: [
      /* @__PURE__ */ c(M, { value: W, children: a(":filter: all", { filter: e.label }) }),
      e.options.filter((m) => m.value !== "").map((m) => /* @__PURE__ */ c(M, { value: m.value, children: m.label }, m.value))
    ] })
  ] }, e.key), de = (e) => z(e[t.columns[0].key]), $ = o.data.map((e) => t.rowMenu?.(e) ?? []), V = $.some((e) => e.length > 0), Re = w.length + (S ? 1 : 0) + (V ? 1 : 0);
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-4", children: [
    /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ n(
        "form",
        {
          className: "commerce-table-search cm:relative cm:w-full cm:max-w-xs cm:sm:w-auto cm:sm:flex-[1_1_12rem]",
          role: "search",
          onSubmit: (e) => {
            e.preventDefault(), T(), u({ search: N.trim() });
          },
          children: [
            /* @__PURE__ */ c(Le, { className: "cm:pointer-events-none cm:absolute cm:top-1/2 cm:left-2.5 cm:size-4 cm:-translate-y-1/2 cm:text-muted-foreground" }),
            /* @__PURE__ */ c(
              g,
              {
                ref: F,
                type: "search",
                className: "commerce-table-search__input cm:pl-9 cm:pr-9",
                value: N,
                "aria-label": a("Search"),
                placeholder: t.searchPlaceholder ?? a("Search…"),
                onChange: (e) => H(e.target.value),
                onKeyDown: (e) => {
                  e.key === "Escape" && N !== "" && (e.preventDefault(), H(""));
                }
              }
            ),
            N !== "" && /* @__PURE__ */ c(
              "button",
              {
                type: "button",
                "aria-label": a("Clear search"),
                onClick: () => {
                  H(""), F.current?.focus();
                },
                className: "commerce-table-search__clear cm:absolute cm:top-1/2 cm:right-1.5 cm:inline-flex cm:size-7 cm:-translate-y-1/2 cm:items-center cm:justify-center cm:rounded-md cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-accent-foreground",
                children: /* @__PURE__ */ c(q, { className: "cm:size-4" })
              }
            )
          ]
        }
      ),
      Pe.map((e) => /* @__PURE__ */ n("span", { className: "commerce-table-chip cm:inline-flex cm:h-9 cm:items-center cm:gap-1 cm:rounded-md cm:border cm:bg-muted/60 cm:pr-1 cm:pl-3 cm:text-sm", children: [
        /* @__PURE__ */ n("span", { className: "cm:max-w-56 cm:truncate", children: [
          e.label,
          ": ",
          e.options.find((r) => r.value === s.filters?.[e.key])?.label ?? s.filters?.[e.key]
        ] }),
        /* @__PURE__ */ c(
          "button",
          {
            type: "button",
            "aria-label": a("Remove filter :filter", { filter: e.label }),
            onClick: () => oe(e.key, ""),
            className: "cm:inline-flex cm:size-7 cm:items-center cm:justify-center cm:rounded cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-accent-foreground",
            children: /* @__PURE__ */ c(q, { className: "cm:size-4" })
          }
        )
      ] }, e.key)),
      De.map((e) => me(e, "cm:w-40")),
      j.length > 0 && /* @__PURE__ */ n(xe, { children: [
        /* @__PURE__ */ c(we, { asChild: !0, children: /* @__PURE__ */ n(l, { variant: "outline", children: [
          /* @__PURE__ */ c(Oe, {}),
          " ",
          a("More filters"),
          ie > 0 ? ` (${ie})` : ""
        ] }) }),
        /* @__PURE__ */ c(Se, { align: "start", className: "cm:grid cm:w-80 cm:gap-2", children: j.map((e) => /* @__PURE__ */ n("label", { className: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: e.label }),
          me(e, "cm:w-full")
        ] }, e.key)) })
      ] }),
      U && /* @__PURE__ */ n(l, { variant: "ghost", onClick: () => {
        T(), B(""), u({ search: "", filters: {} });
      }, children: [
        /* @__PURE__ */ c(q, {}),
        " ",
        a("Clear")
      ] }),
      re && /* @__PURE__ */ n(te, { children: [
        /* @__PURE__ */ c(ne, { asChild: !0, children: /* @__PURE__ */ n(l, { variant: "outline", className: "cm:ml-auto", children: [
          /* @__PURE__ */ c(Fe, {}),
          " ",
          a("Columns")
        ] }) }),
        /* @__PURE__ */ n(ae, { align: "end", children: [
          /* @__PURE__ */ c(Ne, { children: a("Show columns") }),
          t.columns.map((e) => /* @__PURE__ */ c(
            Ce,
            {
              checked: (x ?? []).includes(e.key),
              onSelect: (r) => r.preventDefault(),
              onCheckedChange: (r) => Ie(e.key, r),
              children: e.label
            },
            e.key
          ))
        ] })
      ] })
    ] }),
    t.columns.some((e) => e.type === "datetime") && /* @__PURE__ */ c(Ze, {}),
    S && b.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", role: "region", "aria-label": a("Bulk actions"), children: [
      /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: a(":count selected", { count: y(b.length) }) }),
      t.bulkActions.map((e) => /* @__PURE__ */ c(l, { type: "button", size: "sm", variant: e.variant === "destructive" ? "destructive" : "outline", onClick: () => Ee(e), children: e.label }, e.key))
    ] }),
    /* @__PURE__ */ n(f, { className: "cm:gap-0 cm:overflow-hidden cm:py-0", children: [
      /* @__PURE__ */ c("div", { className: "cm:overflow-x-auto", children: /* @__PURE__ */ n(D, { children: [
        /* @__PURE__ */ c(ye, { className: "cm:bg-muted/60", children: /* @__PURE__ */ n(P, { className: "cm:hover:bg-transparent", children: [
          S && /* @__PURE__ */ c(A, { className: "cm:w-8", children: /* @__PURE__ */ c(
            p,
            {
              "aria-label": a("Select all rows"),
              checked: E.length > 0 && b.length === E.length,
              onCheckedChange: (e) => C(e ? E : [])
            }
          ) }),
          w.map((e) => /* @__PURE__ */ c(A, { "aria-sort": s.sort === e.key ? s.direction === "asc" ? "ascending" : "descending" : void 0, children: e.sortable ? /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              onClick: () => Ae(e),
              className: "cm:-ml-2 cm:inline-flex cm:h-8 cm:items-center cm:gap-1 cm:rounded-md cm:px-2 cm:hover:bg-accent cm:hover:text-accent-foreground",
              children: [
                e.label,
                s.sort === e.key ? s.direction === "asc" ? /* @__PURE__ */ c(He, { className: "cm:size-3" }) : /* @__PURE__ */ c($e, { className: "cm:size-3" }) : /* @__PURE__ */ c(Ve, { className: "cm:size-3 cm:opacity-40" })
              ]
            }
          ) : e.label }, e.key)),
          V && /* @__PURE__ */ c(A, { className: "cm:w-8", children: /* @__PURE__ */ c("span", { className: "cm:sr-only", children: a("Actions") }) })
        ] }) }),
        /* @__PURE__ */ n(ke, { children: [
          o.data.length === 0 && /* @__PURE__ */ c(P, { className: "cm:hover:bg-transparent", children: /* @__PURE__ */ n(k, { colSpan: Re, className: "cm:h-24 cm:text-center cm:text-muted-foreground", children: [
            U ? a("Nothing matches.") : a("Nothing here yet."),
            !U && t.emptyAction && /* @__PURE__ */ c("div", { className: "cm:mt-3", children: t.emptyAction })
          ] }) }),
          o.data.map((e, r) => {
            const m = t.rowHref?.(e) ?? null, d = e.id, K = t.onRowClick ? () => t.onRowClick(e) : m ? () => G.visit(m) : void 0;
            return /* @__PURE__ */ n(
              P,
              {
                "data-state": d !== void 0 && b.includes(d) ? "selected" : void 0,
                className: [K ? "cm:cursor-pointer" : "", t.rowClassName?.(e) ?? ""].join(" ").trim() || void 0,
                onClick: K ? (i) => {
                  i.target.closest('a, button, input, label, [role="checkbox"], [role="menu"]') || K();
                } : void 0,
                children: [
                  S && /* @__PURE__ */ c(k, { children: d !== void 0 && /* @__PURE__ */ c(
                    p,
                    {
                      "aria-label": a("Select :name", { name: de(e) }),
                      checked: b.includes(d),
                      onCheckedChange: (i) => C((v) => i ? [...v, d] : v.filter((I) => I !== d))
                    }
                  ) }),
                  w.map((i, v) => {
                    const I = t.renderCell?.(e, i), Q = e[i.key], he = I === void 0 ? i.type === "number" && typeof Q == "number" ? y(Q) : z(Q) : I;
                    return /* @__PURE__ */ n(k, { className: i.wrap ? "cm:min-w-44 cm:max-w-72 cm:whitespace-normal" : "cm:whitespace-nowrap", children: [
                      m && v === 0 ? /* @__PURE__ */ c(pe, { href: m, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: he }) : he,
                      v === 0 && (() => {
                        const ue = We(ze.filter((h) => h.key !== i.key && e[h.key] != null && !(t.mobileBadgeSkip?.[h.key] !== void 0 && e[`${h.key}_raw`] === t.mobileBadgeSkip[h.key])), (h) => z(e[h.key]));
                        return ue.length > 0 && /* @__PURE__ */ c("div", { "aria-hidden": "true", "data-mobile-badges": !0, className: "cm:mt-1 cm:flex cm:max-w-48 cm:flex-wrap cm:gap-1 cm:md:hidden", children: ue.map((h) => /* @__PURE__ */ c(Qe, { children: t.renderCell?.(e, h) ?? z(e[h.key]) }, h.key)) });
                      })()
                    ] }, i.key);
                  }),
                  V && /* @__PURE__ */ c(k, { children: $[r].length > 0 && /* @__PURE__ */ n(te, { children: [
                    /* @__PURE__ */ c(ne, { asChild: !0, children: /* @__PURE__ */ c(l, { type: "button", variant: "ghost", size: "icon", className: "cm:size-8", "aria-label": a("Actions for :title", { title: de(e) }), children: /* @__PURE__ */ c(Xe, {}) }) }),
                    /* @__PURE__ */ c(ae, { align: "end", children: $[r].map((i) => i.href ? /* @__PURE__ */ c(le, { asChild: !0, children: /* @__PURE__ */ c(pe, { href: i.href, children: i.label }) }, i.label) : /* @__PURE__ */ c(le, { onSelect: i.onSelect, children: i.label }, i.label)) })
                  ] }) })
                ]
              },
              String(d ?? r)
            );
          })
        ] })
      ] }) }),
      /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-4 cm:border-t cm:px-6 cm:py-3 cm:text-sm cm:text-muted-foreground", children: [
        /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:gap-4", children: [
          /* @__PURE__ */ c("span", { children: o.total === 0 ? a("No rows") : a(":from–:to of :total", { from: y(o.from ?? 0), to: y(o.to ?? 0), total: y(o.total) }) }),
          o.total > be[0] && /* @__PURE__ */ n(Z, { value: String(s.perPage), onValueChange: (e) => u({ perPage: Number(e) }), children: [
            /* @__PURE__ */ c(J, { className: "cm:h-8 cm:w-auto", "aria-label": a("Rows per page"), children: /* @__PURE__ */ c(ee, {}) }),
            /* @__PURE__ */ c(ce, { children: be.map((e) => /* @__PURE__ */ c(M, { value: String(e), children: a(":count per page", { count: e }) }, e)) })
          ] })
        ] }),
        o.last_page > 1 && /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
          /* @__PURE__ */ c("span", { children: a("Page :page of :pages", { page: o.current_page, pages: o.last_page }) }),
          /* @__PURE__ */ c(
            l,
            {
              type: "button",
              variant: "outline",
              size: "icon",
              className: "cm:size-8",
              "aria-label": a("Previous page"),
              disabled: o.current_page <= 1,
              onClick: () => u({ page: o.current_page - 1 }),
              children: /* @__PURE__ */ c(Ye, {})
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
              disabled: o.current_page >= o.last_page,
              onClick: () => u({ page: o.current_page + 1 }),
              children: /* @__PURE__ */ c(qe, {})
            }
          )
        ] })
      ] })
    ] }),
    Be
  ] });
}
export {
  sc as D,
  Je as t
};
