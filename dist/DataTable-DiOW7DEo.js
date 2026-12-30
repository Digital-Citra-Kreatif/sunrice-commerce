import { O as V, Q as Ke, i as Z, U as Oe, g as Ve, j as a, c as t, V as Ze, t as l, X as de, W as qe, Y as he, Z as Qe, h as ue, _ as Xe, $ as Ye, a0 as Ge, p as We, s as Je, k as et, a1 as tt, a2 as ct, a3 as at } from "./main-CwOdAg3C.js";
import { r as nt } from "./relative-BDmjuiVR.js";
import { s, N as lt, C as st } from "./stack-IBrODXW8.js";
import { S as rt } from "./StoreTimeNote-CzUglqFW.js";
const fe = (c) => globalThis.Sunrice?.t?.(c) ?? c, it = [10, 25, 50, 100, 200];
function ot(c, i = {}) {
  const h = { ...c, ...i }, o = {};
  h.search && (o.search = h.search);
  const f = Object.fromEntries(Object.entries(h.filters ?? {}).filter(([, v]) => v !== ""));
  return Object.keys(f).length > 0 && (o.filters = f), h.sort && (o.sort = (h.direction === "desc" ? "-" : "") + h.sort), h.perPage && (o.per_page = h.perPage), i.page && i.page > 1 && (o.page = i.page), o;
}
function ge(c) {
  return c == null || c === "" ? "—" : typeof c == "boolean" ? fe(c ? "Yes" : "No") : String(c);
}
function mt(c, i, h) {
  const o = i && (h ?? i);
  return o ? c.filter((f, v) => v === 0 || o.includes(f.key)) : c;
}
function dt(c) {
  const [i, h] = V(!1), o = c?.[0];
  return Ke(() => {
    let f;
    const v = Z.router.on("start", (z) => {
      const { method: N, url: w, only: y } = z.detail.visit;
      N !== "get" || w.pathname !== window.location.pathname || o !== void 0 && !y.includes(o) || (window.clearTimeout(f), f = window.setTimeout(() => h(!0), 150));
    }), M = Z.router.on("finish", () => {
      window.clearTimeout(f), h(!1);
    });
    return () => {
      window.clearTimeout(f), v(), M();
    };
  }, [o]), i;
}
const { router: be, Link: ye } = Z, ht = Ze, ut = at, O = "__all", ve = 3;
function vt(c) {
  const {
    Button: i,
    Card: h,
    Checkbox: o,
    Skeleton: f,
    Table: v,
    TableHeader: M,
    TableBody: z,
    TableRow: N,
    TableHead: w,
    TableCell: y,
    Select: pe,
    SelectTrigger: ke,
    SelectValue: Ne,
    SelectContent: we,
    SelectItem: q,
    DropdownMenu: Q,
    DropdownMenuTrigger: X,
    DropdownMenuContent: Y,
    DropdownMenuLabel: xe,
    DropdownMenuCheckboxItem: Ce,
    DropdownMenuItem: G,
    Popover: Se,
    PopoverTrigger: Te,
    PopoverContent: De,
    ListFooter: _e,
    NothingMatches: Ae,
    SearchInput: Ie,
    TrashHint: Le
  } = ht, { meta: m, rows: g } = c, [x, D] = V([]), j = dt(c.only), _ = c.visibleColumns !== void 0 && c.tableKey !== void 0, [Pe, Me] = V(), S = mt(c.columns, _ ? c.visibleColumns : void 0, Pe), W = (e) => S.includes(e), ze = ut(c.tableKey ?? "commerce-table", _ ? { columns: c.visibleColumns } : null), je = (e, n) => {
    const d = c.columns.filter((u) => u.key === e ? n : W(u)).map((u) => u.key);
    Me(d), ze.setColumns(d);
  }, b = c.trash?.on === !0, p = (c.bulkActions ?? []).length > 0 && c.bulkUrl !== void 0, R = g.data.map((e) => e.id).filter((e) => e !== void 0), U = c.filters ?? [], J = U.filter((e) => e.type !== "chip"), Re = J.slice(0, ve), E = J.slice(ve), F = (e) => (m.filters?.[e] ?? "") !== "", ee = E.filter((e) => F(e.key)).length, Ue = U.filter((e) => e.type === "chip" && F(e.key)), $ = U.some((e) => F(e.key)) || !!m.search, te = Oe(m);
  te.current = m;
  const k = (e) => {
    D([]), be.get(window.location.pathname, ot(te.current, e), { preserveState: !0, preserveScroll: !0, replace: !0, ...c.only ? { only: c.only } : {} });
  }, ce = (e, n) => k({ filters: { ...m.filters, [e]: n === O ? "" : n } }), ae = () => k({ search: "", filters: b ? { trashed: "only" } : {} }), ne = () => k({ search: "", filters: { trashed: "only" } }), Ee = (e) => k({ sort: e.key, direction: m.sort === e.key && m.direction === "asc" ? "desc" : "asc" }), [le, Fe] = Ve(), B = (e, n) => be.post(c.bulkUrl, { action: e, ids: n }, { preserveScroll: !0, onSuccess: () => D([]) }), $e = async (e) => {
    e.confirm && !await le(e.confirm, { confirmLabel: e.label, destructive: e.variant === "destructive" }) || B(e.key, x);
  }, A = (e) => p && c.bulkActions.some((n) => n.key === e), Be = async (e) => {
    await le({ title: l("Permanently delete :name?", { name: H(e) }), description: l("This can't be undone."), confirmLabel: l("Permanently delete"), destructive: !0 }) && B("force_delete", [e.id]);
  }, se = (e, n) => /* @__PURE__ */ a(pe, { value: m.filters?.[e.key] || O, onValueChange: (d) => ce(e.key, d), children: [
    /* @__PURE__ */ t(ke, { className: n, "aria-label": e.label, children: /* @__PURE__ */ t(Ne, {}) }),
    /* @__PURE__ */ a(we, { children: [
      /* @__PURE__ */ t(q, { value: O, children: l(":filter: all", { filter: e.label }) }),
      e.options.filter((d) => d.value !== "").map((d) => /* @__PURE__ */ t(q, { value: d.value, children: d.label }, d.value))
    ] })
  ] }, e.key), H = (e) => ge(e[c.columns[0].key]), K = g.data.map((e) => b ? [] : c.rowMenu?.(e) ?? []), I = K.some((e) => e.length > 0), L = b && (A("restore") || A("force_delete")), He = S.length + (p ? 1 : 0) + (b ? 1 : 0) + (I || L ? 1 : 0), re = (e) => e.type === "number" ? "cm:text-right cm:tabular-nums" : void 0, ie = (e, n) => n === 0 ? s.title : e.key === "actions" ? s.cell("actions") : s.field(e.label);
  return /* @__PURE__ */ a("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-4", children: [
    /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ t(Ie, { value: m.search, onSearch: (e) => k({ search: e }), "aria-label": l("Search"), placeholder: c.searchPlaceholder ?? l("Search…") }),
      Ue.map((e) => /* @__PURE__ */ a("span", { className: "commerce-table-chip cm:inline-flex cm:h-9 cm:items-center cm:gap-1 cm:rounded-md cm:border cm:bg-muted/60 cm:pr-1 cm:pl-3 cm:text-sm", children: [
        /* @__PURE__ */ a("span", { className: "cm:max-w-56 cm:truncate", children: [
          e.label,
          ": ",
          e.options.find((n) => n.value === m.filters?.[e.key])?.label ?? m.filters?.[e.key]
        ] }),
        /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            "aria-label": l("Remove filter :filter", { filter: e.label }),
            onClick: () => ce(e.key, ""),
            className: "cm:inline-flex cm:size-7 cm:items-center cm:justify-center cm:rounded cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-accent-foreground",
            children: /* @__PURE__ */ t(de, { className: "cm:size-4" })
          }
        )
      ] }, e.key)),
      Re.map((e) => se(e, "cm:w-auto cm:min-w-40 cm:max-w-full")),
      E.length > 0 && /* @__PURE__ */ a(Se, { children: [
        /* @__PURE__ */ t(Te, { asChild: !0, children: /* @__PURE__ */ a(i, { variant: "outline", children: [
          /* @__PURE__ */ t(qe, {}),
          " ",
          l("More filters"),
          ee > 0 ? ` (${ee})` : ""
        ] }) }),
        /* @__PURE__ */ t(De, { align: "start", className: "cm:grid cm:w-80 cm:gap-2", children: E.map((e) => /* @__PURE__ */ a("label", { className: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e.label }),
          se(e, "cm:w-full")
        ] }, e.key)) })
      ] }),
      $ && g.data.length > 0 && /* @__PURE__ */ a(i, { variant: "ghost", onClick: ae, children: [
        /* @__PURE__ */ t(de, {}),
        " ",
        l("Clear filters")
      ] }),
      (_ || c.trash && !b) && /* @__PURE__ */ a("div", { className: "cm:ml-auto cm:flex cm:items-center cm:gap-2", children: [
        c.trash && !b && /* @__PURE__ */ a(i, { variant: "ghost", onClick: ne, children: [
          /* @__PURE__ */ t(he, {}),
          " ",
          l("Trash")
        ] }),
        _ && /* @__PURE__ */ a(Q, { children: [
          /* @__PURE__ */ t(X, { asChild: !0, children: /* @__PURE__ */ a(i, { variant: "outline", children: [
            /* @__PURE__ */ t(Qe, {}),
            " ",
            l("Columns")
          ] }) }),
          /* @__PURE__ */ a(Y, { align: "end", children: [
            /* @__PURE__ */ t(xe, { children: l("Show columns") }),
            c.columns.slice(1).map((e) => /* @__PURE__ */ t(
              Ce,
              {
                checked: W(e),
                onSelect: (n) => n.preventDefault(),
                onCheckedChange: (n) => je(e.key, n),
                children: e.label
              },
              e.key
            ))
          ] })
        ] })
      ] }),
      p && x.length > 0 && /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", role: "region", "aria-label": l("Bulk actions"), children: [
        /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: l(":count selected", { count: ue(x.length) }) }),
        c.bulkActions.map((e) => /* @__PURE__ */ t(i, { type: "button", variant: e.variant === "destructive" ? "destructive" : "outline", onClick: () => $e(e), children: e.label }, e.key))
      ] })
    ] }),
    c.columns.some((e) => e.type === "datetime") && /* @__PURE__ */ t(rt, {}),
    /* @__PURE__ */ a(h, { className: "cm:gap-0 cm:overflow-hidden cm:py-0", children: [
      /* @__PURE__ */ a(v, { ...s.table, className: `${s.table.className} cm:lg:max-2xl:[&_:is(th,td)]:px-3`, children: [
        /* @__PURE__ */ t(M, { className: "cm:bg-muted/60", ...s.group, children: /* @__PURE__ */ a(N, { className: "cm:hover:bg-transparent", ...s.row, children: [
          p && /* @__PURE__ */ t(w, { className: "cm:w-8", ...s.head("select"), children: /* @__PURE__ */ t(
            o,
            {
              "aria-label": l("Select all rows"),
              checked: R.length > 0 && x.length === R.length,
              onCheckedChange: (e) => D(e ? R : [])
            }
          ) }),
          S.map((e) => /* @__PURE__ */ t(w, { className: re(e), ...s.head(e.sortable ? "sort" : "plain"), "aria-sort": m.sort === e.key ? m.direction === "asc" ? "ascending" : "descending" : void 0, children: e.sortable ? /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              onClick: () => Ee(e),
              className: `${e.type === "number" ? "cm:-mr-2" : "cm:-ml-2"} cm:inline-flex cm:h-8 cm:items-center cm:gap-1 cm:rounded-md cm:px-2 cm:hover:bg-accent cm:hover:text-accent-foreground`,
              children: [
                e.label,
                m.sort === e.key ? m.direction === "asc" ? /* @__PURE__ */ t(Xe, { className: "cm:size-3" }) : /* @__PURE__ */ t(Ye, { className: "cm:size-3" }) : /* @__PURE__ */ t(Ge, { className: "cm:size-3 cm:opacity-40" })
              ]
            }
          ) : e.label }, e.key)),
          b && /* @__PURE__ */ t(w, { ...s.head(), children: l("Deleted") }),
          (I || L) && /* @__PURE__ */ t(w, { className: "cm:w-px", ...s.head("actions"), children: /* @__PURE__ */ t("span", { className: "cm:sr-only", children: l("Actions") }) })
        ] }) }),
        /* @__PURE__ */ a(z, { ...s.group, children: [
          j && Array.from({ length: Math.max(g.data.length, 3) }, (e, n) => /* @__PURE__ */ a(N, { className: "cm:hover:bg-transparent", "aria-hidden": "true", ...s.row, children: [
            p && /* @__PURE__ */ t(y, { ...s.cell("select"), children: /* @__PURE__ */ t(f, { className: "cm:size-4" }) }),
            S.map((d, u) => /* @__PURE__ */ t(y, { ...ie(d, u), children: /* @__PURE__ */ t(f, { className: "cm:h-4 cm:w-24 cm:max-w-full" }) }, d.key)),
            b && /* @__PURE__ */ t(y, { ...s.field(l("Deleted")), children: /* @__PURE__ */ t(f, { className: "cm:h-4 cm:w-20" }) }),
            (I || L) && /* @__PURE__ */ t(y, { ...s.cell("actions") })
          ] }, `loading-${n}`)),
          !j && g.data.length === 0 && /* @__PURE__ */ t(N, { className: "cm:hover:bg-transparent", ...s.row, children: /* @__PURE__ */ t(y, { colSpan: He, className: "cm:h-24 cm:text-center cm:text-muted-foreground", ...s.cell("empty"), children: /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-3", children: [
            $ ? /* @__PURE__ */ t(Ae, { onClear: ae }) : b ? l("The trash is empty.") : c.items ? l("No :resource yet.", { resource: c.items }) : l("Nothing here yet."),
            !$ && !b && c.emptyAction,
            !b && c.trash && /* @__PURE__ */ t(Le, { count: c.trash.count, onShow: ne })
          ] }) }) }),
          !j && g.data.map((e, n) => {
            const d = c.rowHref?.(e) ?? null, u = e.id, oe = typeof e.deleted_at == "string" ? e.deleted_at : null;
            return /* @__PURE__ */ a(
              N,
              {
                "data-state": u !== void 0 && x.includes(u) ? "selected" : void 0,
                "data-selectable": p ? "" : void 0,
                className: [b ? "cm:text-muted-foreground" : "", c.rowClassName?.(e) ?? ""].join(" ").trim() || void 0,
                ...s.row,
                children: [
                  p && /* @__PURE__ */ t(y, { ...s.cell("select"), children: u !== void 0 && /* @__PURE__ */ t(
                    o,
                    {
                      "aria-label": l("Select :name", { name: H(e) }),
                      checked: x.includes(u),
                      onCheckedChange: (r) => D((C) => r ? [...C, u] : C.filter((P) => P !== u))
                    }
                  ) }),
                  S.map((r, C) => {
                    const P = c.renderCell?.(e, r), T = e[r.key], me = P === void 0 ? r.type === "number" && typeof T == "number" ? ue(T) : ge(T) : P;
                    return /* @__PURE__ */ t(y, { className: re(r), ...ie(r, C), children: /* @__PURE__ */ t("div", { className: r.wrap ? "cm:lg:min-w-44 cm:lg:max-w-72 cm:lg:whitespace-normal" : C === 0 ? lt : st, title: typeof T == "string" && r.type !== "badge" ? T : void 0, children: d && C === 0 ? /* @__PURE__ */ t(ye, { href: d, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: me }) : me }) }, r.key);
                  }),
                  b && /* @__PURE__ */ t(y, { title: et(oe), ...s.field(l("Deleted")), children: nt(oe, { timeZone: Je(), locale: We() }) }),
                  L && /* @__PURE__ */ t(y, { className: "cm:w-px", ...s.cell("trash-actions"), children: /* @__PURE__ */ a("div", { className: "cm:flex cm:items-center cm:justify-end cm:gap-2", children: [
                    A("restore") && /* @__PURE__ */ a(i, { type: "button", variant: "outline", size: "sm", onClick: () => B("restore", [u]), children: [
                      /* @__PURE__ */ t(tt, {}),
                      " ",
                      l("Restore")
                    ] }),
                    A("force_delete") && (typeof e.kept == "string" ? /* @__PURE__ */ t("span", { className: "cm:text-xs", children: e.kept }) : /* @__PURE__ */ a(i, { type: "button", variant: "ghost", size: "sm", className: "cm:text-destructive cm:hover:text-destructive", onClick: () => {
                      Be(e);
                    }, children: [
                      /* @__PURE__ */ t(he, {}),
                      " ",
                      l("Permanently delete")
                    ] }))
                  ] }) }),
                  I && /* @__PURE__ */ t(y, { className: "cm:w-px", ...s.cell("actions"), children: K[n].length > 0 && /* @__PURE__ */ a(Q, { children: [
                    /* @__PURE__ */ t(X, { asChild: !0, children: /* @__PURE__ */ t(i, { type: "button", variant: "ghost", size: "icon", className: "cm:size-8", "aria-label": l("Actions for :title", { title: H(e) }), children: /* @__PURE__ */ t(ct, {}) }) }),
                    /* @__PURE__ */ t(Y, { align: "end", onCloseAutoFocus: (r) => {
                      document.querySelector('[role="dialog"][data-state="open"]') && r.preventDefault();
                    }, children: K[n].map((r) => r.href ? /* @__PURE__ */ t(G, { asChild: !0, children: /* @__PURE__ */ t(ye, { href: r.href, children: r.label }) }, r.label) : /* @__PURE__ */ t(G, { onSelect: r.onSelect, children: r.label }, r.label)) })
                  ] }) })
                ]
              },
              String(u ?? n)
            );
          })
        ] })
      ] }),
      /* @__PURE__ */ t("div", { onClickCapture: c.only ? (e) => {
        const n = e.target.closest("a");
        !n || e.ctrlKey || e.metaKey || e.shiftKey || (e.preventDefault(), k({ page: Number(new URL(n.href).searchParams.get("page") ?? 1) }));
      } : void 0, children: /* @__PURE__ */ t(
        _e,
        {
          from: g.from,
          to: g.to,
          total: g.total,
          page: g.current_page,
          pages: g.last_page,
          prevUrl: g.prev_page_url,
          nextUrl: g.next_page_url,
          perPage: { value: m.perPage, options: it, onChange: (e) => k({ perPage: e }) }
        }
      ) })
    ] }),
    Fe
  ] });
}
export {
  vt as D,
  ot as t
};
