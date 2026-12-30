import { G as K, H as G, I as he, j as n, b as c, J as Ee, U as Re, t as a, X as Q, L as je, N as Le, O as Ue, Q as He, V as Oe, i as Fe, W as $e, Y as Ve, Z as Ke, _ as Ge, $ as Qe } from "./main-YsXNeseV.js";
import { d as Xe } from "./orderBadges-D7bCVwSq.js";
import { u as Ye } from "./ConfirmDialog-BYV5NemD.js";
const ue = (t) => globalThis.Sunrice?.t?.(t) ?? t, ge = [10, 25, 50, 100, 200];
function qe(t, g = {}) {
  const l = { ...t, ...g }, f = {};
  l.search && (f.search = l.search);
  const p = Object.fromEntries(Object.entries(l.filters ?? {}).filter(([, z]) => z !== ""));
  return Object.keys(p).length > 0 && (f.filters = p), l.sort && (f.sort = (l.direction === "desc" ? "-" : "") + l.sort), l.perPage && (f.per_page = l.perPage), g.page && g.page > 1 && (f.page = g.page), f;
}
const Je = 400;
function We(t, g) {
  const l = t.trim();
  return l === (g ?? "").trim() ? "none" : l === "" ? "now" : "later";
}
function T(t) {
  return t == null || t === "" ? "—" : typeof t == "boolean" ? ue(t ? "Yes" : "No") : String(t);
}
const { router: X, Link: fe } = Fe, Ze = Re, ec = Qe, Y = "__all", be = 3;
function ac(t) {
  const {
    Input: g,
    Button: l,
    Card: f,
    Checkbox: p,
    Table: z,
    TableHeader: pe,
    TableBody: ve,
    TableRow: D,
    TableHead: P,
    TableCell: y,
    Select: q,
    SelectTrigger: J,
    SelectValue: W,
    SelectContent: Z,
    SelectItem: A,
    DropdownMenu: ee,
    DropdownMenuTrigger: ce,
    DropdownMenuContent: te,
    DropdownMenuLabel: ye,
    DropdownMenuCheckboxItem: ke,
    DropdownMenuItem: ne,
    Popover: Ne,
    PopoverTrigger: Ce,
    PopoverContent: xe
  } = Ze, { meta: s, rows: i } = t, [k, M] = K(s.search ?? ""), [b, N] = K([]), ae = t.visibleColumns !== void 0 && t.tableKey !== void 0, [C, we] = K(t.visibleColumns), Se = ec(t.tableKey ?? "commerce-table", ae ? { columns: t.visibleColumns } : null), _e = (e, r) => {
    const m = t.columns.map((d) => d.key).filter((d) => d === e ? r : (C ?? []).includes(d));
    m.length !== 0 && (we(m), Se.setColumns(m));
  }, x = C ? t.columns.filter((e) => C.includes(e.key)) : t.columns, Ie = x.filter((e) => e.type === "badge" && t.mobileBadgeColumns?.includes(e.key)), w = (t.bulkActions ?? []).length > 0 && t.bulkUrl !== void 0, B = i.data.map((e) => e.id).filter((e) => e !== void 0), E = t.filters ?? [], le = E.filter((e) => e.type !== "chip"), Te = le.slice(0, be), R = le.slice(be), j = (e) => (s.filters?.[e] ?? "") !== "", re = R.filter((e) => j(e.key)).length, ze = E.filter((e) => e.type === "chip" && j(e.key)), L = E.some((e) => j(e.key)) || !!s.search, U = G(s);
  U.current = s;
  const u = (e) => {
    N([]), X.get(window.location.pathname, qe(U.current, e), { preserveState: !0, preserveScroll: !0, replace: !0, ...t.only ? { only: t.only } : {} });
  }, H = G(null), S = G(void 0), _ = () => {
    clearTimeout(S.current), S.current = void 0;
  };
  he(() => _, []), he(() => {
    document.activeElement !== H.current && M(s.search ?? "");
  }, [s.search]);
  const O = (e) => {
    M(e), _();
    const r = We(e, U.current.search);
    r === "now" && u({ search: "" }), r === "later" && (S.current = setTimeout(() => {
      S.current = void 0, u({ search: e.trim() });
    }, Je));
  }, se = (e, r) => u({ filters: { ...s.filters, [e]: r === Y ? "" : r } }), De = (e) => u({ sort: e.key, direction: s.sort === e.key && s.direction === "asc" ? "desc" : "asc" }), [Pe, Ae] = Ye(), Me = async (e) => {
    e.confirm && !await Pe(e.confirm, { confirmLabel: e.label, destructive: e.variant === "destructive" }) || X.post(t.bulkUrl, { action: e.key, ids: b }, { preserveScroll: !0, onSuccess: () => N([]) });
  }, ie = (e, r) => /* @__PURE__ */ n(q, { value: s.filters?.[e.key] || Y, onValueChange: (m) => se(e.key, m), children: [
    /* @__PURE__ */ c(J, { className: r, "aria-label": e.label, children: /* @__PURE__ */ c(W, {}) }),
    /* @__PURE__ */ n(Z, { children: [
      /* @__PURE__ */ c(A, { value: Y, children: a(":filter: all", { filter: e.label }) }),
      e.options.filter((m) => m.value !== "").map((m) => /* @__PURE__ */ c(A, { value: m.value, children: m.label }, m.value))
    ] })
  ] }, e.key), oe = (e) => T(e[t.columns[0].key]), F = i.data.map((e) => t.rowMenu?.(e) ?? []), $ = F.some((e) => e.length > 0), Be = x.length + (w ? 1 : 0) + ($ ? 1 : 0);
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-4", children: [
    /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ n(
        "form",
        {
          className: "commerce-table-search cm:relative cm:w-full cm:max-w-xs cm:sm:w-auto cm:sm:flex-[1_1_12rem]",
          role: "search",
          onSubmit: (e) => {
            e.preventDefault(), _(), u({ search: k.trim() });
          },
          children: [
            /* @__PURE__ */ c(Ee, { className: "cm:pointer-events-none cm:absolute cm:top-1/2 cm:left-2.5 cm:size-4 cm:-translate-y-1/2 cm:text-muted-foreground" }),
            /* @__PURE__ */ c(
              g,
              {
                ref: H,
                type: "search",
                className: "commerce-table-search__input cm:pl-9 cm:pr-9",
                value: k,
                "aria-label": a("Search"),
                placeholder: t.searchPlaceholder ?? a("Search…"),
                onChange: (e) => O(e.target.value),
                onKeyDown: (e) => {
                  e.key === "Escape" && k !== "" && (e.preventDefault(), O(""));
                }
              }
            ),
            k !== "" && /* @__PURE__ */ c(
              "button",
              {
                type: "button",
                "aria-label": a("Clear search"),
                onClick: () => {
                  O(""), H.current?.focus();
                },
                className: "commerce-table-search__clear cm:absolute cm:top-1/2 cm:right-1.5 cm:inline-flex cm:size-7 cm:-translate-y-1/2 cm:items-center cm:justify-center cm:rounded-md cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-accent-foreground",
                children: /* @__PURE__ */ c(Q, { className: "cm:size-4" })
              }
            )
          ]
        }
      ),
      ze.map((e) => /* @__PURE__ */ n("span", { className: "commerce-table-chip cm:inline-flex cm:h-9 cm:items-center cm:gap-1 cm:rounded-md cm:border cm:bg-muted/60 cm:pr-1 cm:pl-3 cm:text-sm", children: [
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
            onClick: () => se(e.key, ""),
            className: "cm:inline-flex cm:size-7 cm:items-center cm:justify-center cm:rounded cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-accent-foreground",
            children: /* @__PURE__ */ c(Q, { className: "cm:size-4" })
          }
        )
      ] }, e.key)),
      Te.map((e) => ie(e, "cm:w-40")),
      R.length > 0 && /* @__PURE__ */ n(Ne, { children: [
        /* @__PURE__ */ c(Ce, { asChild: !0, children: /* @__PURE__ */ n(l, { variant: "outline", children: [
          /* @__PURE__ */ c(je, {}),
          " ",
          a("More filters"),
          re > 0 ? ` (${re})` : ""
        ] }) }),
        /* @__PURE__ */ c(xe, { align: "start", className: "cm:grid cm:w-80 cm:gap-2", children: R.map((e) => /* @__PURE__ */ n("label", { className: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: e.label }),
          ie(e, "cm:w-full")
        ] }, e.key)) })
      ] }),
      L && /* @__PURE__ */ n(l, { variant: "ghost", onClick: () => {
        _(), M(""), u({ search: "", filters: {} });
      }, children: [
        /* @__PURE__ */ c(Q, {}),
        " ",
        a("Clear")
      ] }),
      ae && /* @__PURE__ */ n(ee, { children: [
        /* @__PURE__ */ c(ce, { asChild: !0, children: /* @__PURE__ */ n(l, { variant: "outline", className: "cm:ml-auto", children: [
          /* @__PURE__ */ c(Le, {}),
          " ",
          a("Columns")
        ] }) }),
        /* @__PURE__ */ n(te, { align: "end", children: [
          /* @__PURE__ */ c(ye, { children: a("Show columns") }),
          t.columns.map((e) => /* @__PURE__ */ c(
            ke,
            {
              checked: (C ?? []).includes(e.key),
              onSelect: (r) => r.preventDefault(),
              onCheckedChange: (r) => _e(e.key, r),
              children: e.label
            },
            e.key
          ))
        ] })
      ] })
    ] }),
    w && b.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", role: "region", "aria-label": a("Bulk actions"), children: [
      /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: a(":count selected", { count: b.length }) }),
      t.bulkActions.map((e) => /* @__PURE__ */ c(l, { type: "button", size: "sm", variant: e.variant === "destructive" ? "destructive" : "outline", onClick: () => Me(e), children: e.label }, e.key))
    ] }),
    /* @__PURE__ */ n(f, { className: "cm:gap-0 cm:overflow-hidden cm:py-0", children: [
      /* @__PURE__ */ c("div", { className: "cm:overflow-x-auto", children: /* @__PURE__ */ n(z, { children: [
        /* @__PURE__ */ c(pe, { className: "cm:bg-muted/60", children: /* @__PURE__ */ n(D, { className: "cm:hover:bg-transparent", children: [
          w && /* @__PURE__ */ c(P, { className: "cm:w-8", children: /* @__PURE__ */ c(
            p,
            {
              "aria-label": a("Select all rows"),
              checked: B.length > 0 && b.length === B.length,
              onCheckedChange: (e) => N(e ? B : [])
            }
          ) }),
          x.map((e) => /* @__PURE__ */ c(P, { "aria-sort": s.sort === e.key ? s.direction === "asc" ? "ascending" : "descending" : void 0, children: e.sortable ? /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              onClick: () => De(e),
              className: "cm:-ml-2 cm:inline-flex cm:h-8 cm:items-center cm:gap-1 cm:rounded-md cm:px-2 cm:hover:bg-accent cm:hover:text-accent-foreground",
              children: [
                e.label,
                s.sort === e.key ? s.direction === "asc" ? /* @__PURE__ */ c(Ue, { className: "cm:size-3" }) : /* @__PURE__ */ c(He, { className: "cm:size-3" }) : /* @__PURE__ */ c(Oe, { className: "cm:size-3 cm:opacity-40" })
              ]
            }
          ) : e.label }, e.key)),
          $ && /* @__PURE__ */ c(P, { className: "cm:w-8", children: /* @__PURE__ */ c("span", { className: "cm:sr-only", children: a("Actions") }) })
        ] }) }),
        /* @__PURE__ */ n(ve, { children: [
          i.data.length === 0 && /* @__PURE__ */ c(D, { className: "cm:hover:bg-transparent", children: /* @__PURE__ */ n(y, { colSpan: Be, className: "cm:h-24 cm:text-center cm:text-muted-foreground", children: [
            L ? a("Nothing matches.") : a("Nothing here yet."),
            !L && t.emptyAction && /* @__PURE__ */ c("div", { className: "cm:mt-3", children: t.emptyAction })
          ] }) }),
          i.data.map((e, r) => {
            const m = t.rowHref?.(e) ?? null, d = e.id, V = t.onRowClick ? () => t.onRowClick(e) : m ? () => X.visit(m) : void 0;
            return /* @__PURE__ */ n(
              D,
              {
                "data-state": d !== void 0 && b.includes(d) ? "selected" : void 0,
                className: [V ? "cm:cursor-pointer" : "", t.rowClassName?.(e) ?? ""].join(" ").trim() || void 0,
                onClick: V ? (o) => {
                  o.target.closest('a, button, input, label, [role="checkbox"], [role="menu"]') || V();
                } : void 0,
                children: [
                  w && /* @__PURE__ */ c(y, { children: d !== void 0 && /* @__PURE__ */ c(
                    p,
                    {
                      "aria-label": a("Select :name", { name: oe(e) }),
                      checked: b.includes(d),
                      onCheckedChange: (o) => N((v) => o ? [...v, d] : v.filter((I) => I !== d))
                    }
                  ) }),
                  x.map((o, v) => {
                    const I = t.renderCell?.(e, o), me = I === void 0 ? T(e[o.key]) : I;
                    return /* @__PURE__ */ n(y, { className: o.wrap ? "cm:min-w-44 cm:max-w-72 cm:whitespace-normal" : "cm:whitespace-nowrap", children: [
                      m && v === 0 ? /* @__PURE__ */ c(fe, { href: m, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: me }) : me,
                      v === 0 && (() => {
                        const de = Xe(Ie.filter((h) => h.key !== o.key && e[h.key] != null && !(t.mobileBadgeSkip?.[h.key] !== void 0 && e[`${h.key}_raw`] === t.mobileBadgeSkip[h.key])), (h) => T(e[h.key]));
                        return de.length > 0 && /* @__PURE__ */ c("div", { "aria-hidden": "true", "data-mobile-badges": !0, className: "cm:mt-1 cm:flex cm:max-w-48 cm:flex-wrap cm:gap-1 cm:md:hidden", children: de.map((h) => /* @__PURE__ */ c($e, { children: t.renderCell?.(e, h) ?? T(e[h.key]) }, h.key)) });
                      })()
                    ] }, o.key);
                  }),
                  $ && /* @__PURE__ */ c(y, { children: F[r].length > 0 && /* @__PURE__ */ n(ee, { children: [
                    /* @__PURE__ */ c(ce, { asChild: !0, children: /* @__PURE__ */ c(l, { type: "button", variant: "ghost", size: "icon", className: "cm:size-8", "aria-label": a("Actions for :title", { title: oe(e) }), children: /* @__PURE__ */ c(Ve, {}) }) }),
                    /* @__PURE__ */ c(te, { align: "end", children: F[r].map((o) => o.href ? /* @__PURE__ */ c(ne, { asChild: !0, children: /* @__PURE__ */ c(fe, { href: o.href, children: o.label }) }, o.label) : /* @__PURE__ */ c(ne, { onSelect: o.onSelect, children: o.label }, o.label)) })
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
          /* @__PURE__ */ c("span", { children: i.total === 0 ? a("No rows") : a(":from–:to of :total", { from: i.from, to: i.to, total: i.total }) }),
          i.total > ge[0] && /* @__PURE__ */ n(q, { value: String(s.perPage), onValueChange: (e) => u({ perPage: Number(e) }), children: [
            /* @__PURE__ */ c(J, { className: "cm:h-8 cm:w-auto", "aria-label": a("Rows per page"), children: /* @__PURE__ */ c(W, {}) }),
            /* @__PURE__ */ c(Z, { children: ge.map((e) => /* @__PURE__ */ c(A, { value: String(e), children: a(":count per page", { count: e }) }, e)) })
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
              children: /* @__PURE__ */ c(Ke, {})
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
              children: /* @__PURE__ */ c(Ge, {})
            }
          )
        ] })
      ] })
    ] }),
    Ae
  ] });
}
export {
  ac as D,
  qe as t
};
