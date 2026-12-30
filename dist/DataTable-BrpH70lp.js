import { O as Z, Q as Ke, i as Q, U as Oe, g as Ve, j as a, c as t, V as Ze, t as l, X as he, W as Qe, Y as ue, Z as Xe, h as fe, _ as Ye, $ as qe, a0 as Ge, p as We, s as Je, k as et, a1 as tt, a2 as ct, a3 as at } from "./main-BWrD2t8C.js";
import { r as nt } from "./relative-BDmjuiVR.js";
import { s, N as lt, C as st } from "./stack-IBrODXW8.js";
import { S as rt } from "./StoreTimeNote-CbViv1it.js";
const ge = (c) => globalThis.Sunrice?.t?.(c) ?? c, it = [10, 25, 50, 100, 200];
function ot(c, m = {}) {
  const h = { ...c, ...m }, u = {};
  h.search && (u.search = h.search);
  const y = Object.fromEntries(Object.entries(h.filters ?? {}).filter(([, C]) => C !== ""));
  return Object.keys(y).length > 0 && (u.filters = y), h.sort && (u.sort = (h.direction === "desc" ? "-" : "") + h.sort), h.perPage && (u.per_page = h.perPage), m.page && m.page > 1 && (u.page = m.page), u;
}
function be(c) {
  return c == null || c === "" ? "—" : typeof c == "boolean" ? ge(c ? "Yes" : "No") : String(c);
}
function mt(c) {
  const [m, h] = Z(!1), u = c?.[0];
  return Ke(() => {
    let y;
    const C = Q.router.on("start", (M) => {
      const { method: k, url: N, only: b } = M.detail.visit;
      k !== "get" || N.pathname !== window.location.pathname || u !== void 0 && !b.includes(u) || (window.clearTimeout(y), y = window.setTimeout(() => h(!0), 150));
    }), P = Q.router.on("finish", () => {
      window.clearTimeout(y), h(!1);
    });
    return () => {
      window.clearTimeout(y), C(), P();
    };
  }, [u]), m;
}
const { router: ye, Link: ve } = Q, dt = Ze, ht = at, V = "__all", pe = 3;
function yt(c) {
  const {
    Button: m,
    Card: h,
    Checkbox: u,
    Skeleton: y,
    Table: C,
    TableHeader: P,
    TableBody: M,
    TableRow: k,
    TableHead: N,
    TableCell: b,
    Select: ke,
    SelectTrigger: Ne,
    SelectValue: we,
    SelectContent: xe,
    SelectItem: X,
    DropdownMenu: Y,
    DropdownMenuTrigger: q,
    DropdownMenuContent: G,
    DropdownMenuLabel: Ce,
    DropdownMenuCheckboxItem: Se,
    DropdownMenuItem: W,
    Popover: Te,
    PopoverTrigger: De,
    PopoverContent: _e,
    ListFooter: Ae,
    NothingMatches: Ie,
    SearchInput: Le,
    TrashHint: Pe
  } = dt, { meta: i, rows: f } = c, [w, T] = Z([]), z = mt(c.only), j = c.visibleColumns !== void 0 && c.tableKey !== void 0, [J, Me] = Z(c.visibleColumns), ze = ht(c.tableKey ?? "commerce-table", j ? { columns: c.visibleColumns } : null), R = (e) => !J || e === c.columns[0] || J.includes(e.key), je = (e, n) => {
    const o = c.columns.filter((d) => d.key === e ? n : R(d)).map((d) => d.key);
    Me(o), ze.setColumns(o);
  }, D = c.columns.filter(R), g = c.trash?.on === !0, v = (c.bulkActions ?? []).length > 0 && c.bulkUrl !== void 0, U = f.data.map((e) => e.id).filter((e) => e !== void 0), E = c.filters ?? [], ee = E.filter((e) => e.type !== "chip"), Re = ee.slice(0, pe), $ = ee.slice(pe), F = (e) => (i.filters?.[e] ?? "") !== "", te = $.filter((e) => F(e.key)).length, Ue = E.filter((e) => e.type === "chip" && F(e.key)), B = E.some((e) => F(e.key)) || !!i.search, ce = Oe(i);
  ce.current = i;
  const p = (e) => {
    T([]), ye.get(window.location.pathname, ot(ce.current, e), { preserveState: !0, preserveScroll: !0, replace: !0, ...c.only ? { only: c.only } : {} });
  }, ae = (e, n) => p({ filters: { ...i.filters, [e]: n === V ? "" : n } }), ne = () => p({ search: "", filters: g ? { trashed: "only" } : {} }), le = () => p({ search: "", filters: { trashed: "only" } }), Ee = (e) => p({ sort: e.key, direction: i.sort === e.key && i.direction === "asc" ? "desc" : "asc" }), [se, $e] = Ve(), H = (e, n) => ye.post(c.bulkUrl, { action: e, ids: n }, { preserveScroll: !0, onSuccess: () => T([]) }), Fe = async (e) => {
    e.confirm && !await se(e.confirm, { confirmLabel: e.label, destructive: e.variant === "destructive" }) || H(e.key, w);
  }, _ = (e) => v && c.bulkActions.some((n) => n.key === e), Be = async (e) => {
    await se({ title: l("Permanently delete :name?", { name: K(e) }), description: l("This can't be undone."), confirmLabel: l("Permanently delete"), destructive: !0 }) && H("force_delete", [e.id]);
  }, re = (e, n) => /* @__PURE__ */ a(ke, { value: i.filters?.[e.key] || V, onValueChange: (o) => ae(e.key, o), children: [
    /* @__PURE__ */ t(Ne, { className: n, "aria-label": e.label, children: /* @__PURE__ */ t(we, {}) }),
    /* @__PURE__ */ a(xe, { children: [
      /* @__PURE__ */ t(X, { value: V, children: l(":filter: all", { filter: e.label }) }),
      e.options.filter((o) => o.value !== "").map((o) => /* @__PURE__ */ t(X, { value: o.value, children: o.label }, o.value))
    ] })
  ] }, e.key), K = (e) => be(e[c.columns[0].key]), O = f.data.map((e) => g ? [] : c.rowMenu?.(e) ?? []), A = O.some((e) => e.length > 0), I = g && (_("restore") || _("force_delete")), He = D.length + (v ? 1 : 0) + (g ? 1 : 0) + (A || I ? 1 : 0), ie = (e) => e.type === "number" ? "cm:text-right cm:tabular-nums" : void 0, oe = (e, n) => n === 0 ? s.title : e.key === "actions" ? s.cell("actions") : s.field(e.label);
  return /* @__PURE__ */ a("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-4", children: [
    /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ t(Le, { value: i.search, onSearch: (e) => p({ search: e }), "aria-label": l("Search"), placeholder: c.searchPlaceholder ?? l("Search…") }),
      Ue.map((e) => /* @__PURE__ */ a("span", { className: "commerce-table-chip cm:inline-flex cm:h-9 cm:items-center cm:gap-1 cm:rounded-md cm:border cm:bg-muted/60 cm:pr-1 cm:pl-3 cm:text-sm", children: [
        /* @__PURE__ */ a("span", { className: "cm:max-w-56 cm:truncate", children: [
          e.label,
          ": ",
          e.options.find((n) => n.value === i.filters?.[e.key])?.label ?? i.filters?.[e.key]
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            "aria-label": l("Remove filter :filter", { filter: e.label }),
            onClick: () => ae(e.key, ""),
            className: "cm:inline-flex cm:size-7 cm:items-center cm:justify-center cm:rounded cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-accent-foreground",
            children: /* @__PURE__ */ t(he, { className: "cm:size-4" })
          }
        )
      ] }, e.key)),
      Re.map((e) => re(e, "cm:w-auto cm:min-w-40 cm:max-w-full")),
      $.length > 0 && /* @__PURE__ */ a(Te, { children: [
        /* @__PURE__ */ t(De, { asChild: !0, children: /* @__PURE__ */ a(m, { variant: "outline", children: [
          /* @__PURE__ */ t(Qe, {}),
          " ",
          l("More filters"),
          te > 0 ? ` (${te})` : ""
        ] }) }),
        /* @__PURE__ */ t(_e, { align: "start", className: "cm:grid cm:w-80 cm:gap-2", children: $.map((e) => /* @__PURE__ */ a("label", { className: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e.label }),
          re(e, "cm:w-full")
        ] }, e.key)) })
      ] }),
      B && f.data.length > 0 && /* @__PURE__ */ a(m, { variant: "ghost", onClick: ne, children: [
        /* @__PURE__ */ t(he, {}),
        " ",
        l("Clear filters")
      ] }),
      (j || c.trash && !g) && /* @__PURE__ */ a("div", { className: "cm:ml-auto cm:flex cm:items-center cm:gap-2", children: [
        c.trash && !g && /* @__PURE__ */ a(m, { variant: "ghost", onClick: le, children: [
          /* @__PURE__ */ t(ue, {}),
          " ",
          l("Trash")
        ] }),
        j && /* @__PURE__ */ a(Y, { children: [
          /* @__PURE__ */ t(q, { asChild: !0, children: /* @__PURE__ */ a(m, { variant: "outline", children: [
            /* @__PURE__ */ t(Xe, {}),
            " ",
            l("Columns")
          ] }) }),
          /* @__PURE__ */ a(G, { align: "end", children: [
            /* @__PURE__ */ t(Ce, { children: l("Show columns") }),
            c.columns.slice(1).map((e) => /* @__PURE__ */ t(
              Se,
              {
                checked: R(e),
                onSelect: (n) => n.preventDefault(),
                onCheckedChange: (n) => je(e.key, n),
                children: e.label
              },
              e.key
            ))
          ] })
        ] })
      ] }),
      v && w.length > 0 && /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", role: "region", "aria-label": l("Bulk actions"), children: [
        /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: l(":count selected", { count: fe(w.length) }) }),
        c.bulkActions.map((e) => /* @__PURE__ */ t(m, { type: "button", variant: e.variant === "destructive" ? "destructive" : "outline", onClick: () => Fe(e), children: e.label }, e.key))
      ] })
    ] }),
    c.columns.some((e) => e.type === "datetime") && /* @__PURE__ */ t(rt, {}),
    /* @__PURE__ */ a(h, { className: "cm:gap-0 cm:overflow-hidden cm:py-0", children: [
      /* @__PURE__ */ a(C, { ...s.table, className: `${s.table.className} cm:lg:max-2xl:[&_:is(th,td)]:px-3`, children: [
        /* @__PURE__ */ t(P, { className: "cm:bg-muted/60", ...s.group, children: /* @__PURE__ */ a(k, { className: "cm:hover:bg-transparent", ...s.row, children: [
          v && /* @__PURE__ */ t(N, { className: "cm:w-8", ...s.head("select"), children: /* @__PURE__ */ t(
            u,
            {
              "aria-label": l("Select all rows"),
              checked: U.length > 0 && w.length === U.length,
              onCheckedChange: (e) => T(e ? U : [])
            }
          ) }),
          D.map((e) => /* @__PURE__ */ t(N, { className: ie(e), ...s.head(e.sortable ? "sort" : "plain"), "aria-sort": i.sort === e.key ? i.direction === "asc" ? "ascending" : "descending" : void 0, children: e.sortable ? /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              onClick: () => Ee(e),
              className: `${e.type === "number" ? "cm:-mr-2" : "cm:-ml-2"} cm:inline-flex cm:h-8 cm:items-center cm:gap-1 cm:rounded-md cm:px-2 cm:hover:bg-accent cm:hover:text-accent-foreground`,
              children: [
                e.label,
                i.sort === e.key ? i.direction === "asc" ? /* @__PURE__ */ t(Ye, { className: "cm:size-3" }) : /* @__PURE__ */ t(qe, { className: "cm:size-3" }) : /* @__PURE__ */ t(Ge, { className: "cm:size-3 cm:opacity-40" })
              ]
            }
          ) : e.label }, e.key)),
          g && /* @__PURE__ */ t(N, { ...s.head(), children: l("Deleted") }),
          (A || I) && /* @__PURE__ */ t(N, { className: "cm:w-px", ...s.head("actions"), children: /* @__PURE__ */ t("span", { className: "cm:sr-only", children: l("Actions") }) })
        ] }) }),
        /* @__PURE__ */ a(M, { ...s.group, children: [
          z && Array.from({ length: Math.max(f.data.length, 3) }, (e, n) => /* @__PURE__ */ a(k, { className: "cm:hover:bg-transparent", "aria-hidden": "true", ...s.row, children: [
            v && /* @__PURE__ */ t(b, { ...s.cell("select"), children: /* @__PURE__ */ t(y, { className: "cm:size-4" }) }),
            D.map((o, d) => /* @__PURE__ */ t(b, { ...oe(o, d), children: /* @__PURE__ */ t(y, { className: "cm:h-4 cm:w-24 cm:max-w-full" }) }, o.key)),
            g && /* @__PURE__ */ t(b, { ...s.field(l("Deleted")), children: /* @__PURE__ */ t(y, { className: "cm:h-4 cm:w-20" }) }),
            (A || I) && /* @__PURE__ */ t(b, { ...s.cell("actions") })
          ] }, `loading-${n}`)),
          !z && f.data.length === 0 && /* @__PURE__ */ t(k, { className: "cm:hover:bg-transparent", ...s.row, children: /* @__PURE__ */ t(b, { colSpan: He, className: "cm:h-24 cm:text-center cm:text-muted-foreground", ...s.cell("empty"), children: /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-3", children: [
            B ? /* @__PURE__ */ t(Ie, { onClear: ne }) : g ? l("The trash is empty.") : c.items ? l("No :resource yet.", { resource: c.items }) : l("Nothing here yet."),
            !B && !g && c.emptyAction,
            !g && c.trash && /* @__PURE__ */ t(Pe, { count: c.trash.count, onShow: le })
          ] }) }) }),
          !z && f.data.map((e, n) => {
            const o = c.rowHref?.(e) ?? null, d = e.id, me = typeof e.deleted_at == "string" ? e.deleted_at : null;
            return /* @__PURE__ */ a(
              k,
              {
                "data-state": d !== void 0 && w.includes(d) ? "selected" : void 0,
                "data-selectable": v ? "" : void 0,
                className: [g ? "cm:text-muted-foreground" : "", c.rowClassName?.(e) ?? ""].join(" ").trim() || void 0,
                ...s.row,
                children: [
                  v && /* @__PURE__ */ t(b, { ...s.cell("select"), children: d !== void 0 && /* @__PURE__ */ t(
                    u,
                    {
                      "aria-label": l("Select :name", { name: K(e) }),
                      checked: w.includes(d),
                      onCheckedChange: (r) => T((x) => r ? [...x, d] : x.filter((L) => L !== d))
                    }
                  ) }),
                  D.map((r, x) => {
                    const L = c.renderCell?.(e, r), S = e[r.key], de = L === void 0 ? r.type === "number" && typeof S == "number" ? fe(S) : be(S) : L;
                    return /* @__PURE__ */ t(b, { className: ie(r), ...oe(r, x), children: /* @__PURE__ */ t("div", { className: r.wrap ? "cm:lg:min-w-44 cm:lg:max-w-72 cm:lg:whitespace-normal" : x === 0 ? lt : st, title: typeof S == "string" && r.type !== "badge" ? S : void 0, children: o && x === 0 ? /* @__PURE__ */ t(ve, { href: o, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: de }) : de }) }, r.key);
                  }),
                  g && /* @__PURE__ */ t(b, { title: et(me), ...s.field(l("Deleted")), children: nt(me, { timeZone: Je(), locale: We() }) }),
                  I && /* @__PURE__ */ t(b, { className: "cm:w-px", ...s.cell("trash-actions"), children: /* @__PURE__ */ a("div", { className: "cm:flex cm:items-center cm:justify-end cm:gap-2", children: [
                    _("restore") && /* @__PURE__ */ a(m, { type: "button", variant: "outline", size: "sm", onClick: () => H("restore", [d]), children: [
                      /* @__PURE__ */ t(tt, {}),
                      " ",
                      l("Restore")
                    ] }),
                    _("force_delete") && (typeof e.kept == "string" ? /* @__PURE__ */ t("span", { className: "cm:text-xs", children: e.kept }) : /* @__PURE__ */ a(m, { type: "button", variant: "ghost", size: "sm", className: "cm:text-destructive cm:hover:text-destructive", onClick: () => {
                      Be(e);
                    }, children: [
                      /* @__PURE__ */ t(ue, {}),
                      " ",
                      l("Permanently delete")
                    ] }))
                  ] }) }),
                  A && /* @__PURE__ */ t(b, { className: "cm:w-px", ...s.cell("actions"), children: O[n].length > 0 && /* @__PURE__ */ a(Y, { children: [
                    /* @__PURE__ */ t(q, { asChild: !0, children: /* @__PURE__ */ t(m, { type: "button", variant: "ghost", size: "icon", className: "cm:size-8", "aria-label": l("Actions for :title", { title: K(e) }), children: /* @__PURE__ */ t(ct, {}) }) }),
                    /* @__PURE__ */ t(G, { align: "end", children: O[n].map((r) => r.href ? /* @__PURE__ */ t(W, { asChild: !0, children: /* @__PURE__ */ t(ve, { href: r.href, children: r.label }) }, r.label) : /* @__PURE__ */ t(W, { onSelect: r.onSelect, children: r.label }, r.label)) })
                  ] }) })
                ]
              },
              String(d ?? n)
            );
          })
        ] })
      ] }),
      /* @__PURE__ */ t("div", { onClickCapture: c.only ? (e) => {
        const n = e.target.closest("a");
        !n || e.ctrlKey || e.metaKey || e.shiftKey || (e.preventDefault(), p({ page: Number(new URL(n.href).searchParams.get("page") ?? 1) }));
      } : void 0, children: /* @__PURE__ */ t(
        Ae,
        {
          from: f.from,
          to: f.to,
          total: f.total,
          page: f.current_page,
          pages: f.last_page,
          prevUrl: f.prev_page_url,
          nextUrl: f.next_page_url,
          perPage: { value: i.perPage, options: it, onChange: (e) => p({ perPage: e }) }
        }
      ) })
    ] }),
    $e
  ] });
}
export {
  yt as D,
  ot as t
};
