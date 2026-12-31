import { U as V, V as Ze, i as Z, W as qe, g as Xe, j as a, c as t, X as Ye, t as l, Y as ue, Z as Ge, _ as fe, $ as Qe, k as ge, a0 as We, a1 as Je, a2 as et, p as tt, s as ct, l as nt, a3 as at, a4 as lt, a5 as st } from "./main-C-H9m538.js";
import { r as rt } from "./relative-BDmjuiVR.js";
import { s } from "./stack-DEgYvhGU.js";
import { C as it } from "./Cut-DtLRs5ex.js";
import { S as ot } from "./StoreTimeNote-CgwMbdfe.js";
const be = (c) => globalThis.Sunrice?.t?.(c) ?? c, mt = [10, 25, 50, 100, 200];
function dt(c, i = {}) {
  const h = { ...c, ...i }, o = {};
  h.search && (o.search = h.search);
  const f = Object.fromEntries(Object.entries(h.filters ?? {}).filter(([, v]) => v !== ""));
  return Object.keys(f).length > 0 && (o.filters = f), h.sort && (o.sort = (h.direction === "desc" ? "-" : "") + h.sort), h.perPage && (o.per_page = h.perPage), i.page && i.page > 1 && (o.page = i.page), o;
}
function ye(c) {
  return c == null || c === "" ? "—" : typeof c == "boolean" ? be(c ? "Yes" : "No") : String(c);
}
function ht(c, i, h) {
  const o = i && (h ?? i);
  return o ? c.filter((f, v) => v === 0 || o.includes(f.key)) : c;
}
function ut(c) {
  const [i, h] = V(!1), o = c?.[0];
  return Ze(() => {
    let f;
    const v = Z.router.on("start", (z) => {
      const { method: x, url: N, only: y } = z.detail.visit;
      x !== "get" || N.pathname !== window.location.pathname || o !== void 0 && !y.includes(o) || (window.clearTimeout(f), f = window.setTimeout(() => h(!0), 150));
    }), M = Z.router.on("finish", () => {
      window.clearTimeout(f), h(!1);
    });
    return () => {
      window.clearTimeout(f), v(), M();
    };
  }, [o]), i;
}
const { router: ve, Link: pe } = Z, ft = Ye, gt = st, O = "__all", ke = 3;
function xt(c) {
  const {
    Button: i,
    Card: h,
    Checkbox: o,
    Skeleton: f,
    Table: v,
    TableHeader: M,
    TableBody: z,
    TableRow: x,
    TableHead: N,
    TableCell: y,
    Select: xe,
    SelectTrigger: Ne,
    SelectValue: we,
    SelectContent: Ce,
    SelectItem: q,
    DropdownMenu: X,
    DropdownMenuTrigger: Y,
    DropdownMenuContent: G,
    DropdownMenuLabel: Se,
    DropdownMenuCheckboxItem: Te,
    DropdownMenuItem: Q,
    Popover: De,
    PopoverTrigger: _e,
    PopoverContent: Ae,
    ListFooter: Ie,
    NothingMatches: Pe,
    SearchInput: Le,
    TrashHint: Me
  } = ft, { meta: m, rows: g } = c, [w, T] = V([]), j = ut(c.only), D = c.visibleColumns !== void 0 && c.tableKey !== void 0, [ze, je] = V(), S = ht(c.columns, D ? c.visibleColumns : void 0, ze), W = (e) => S.includes(e), Re = gt(c.tableKey ?? "commerce-table", D ? { columns: c.visibleColumns } : null), Ue = (e, n) => {
    const d = c.columns.filter((u) => u.key === e ? n : W(u)).map((u) => u.key);
    je(d), Re.setColumns(d);
  }, b = c.trash?.on === !0, p = (c.bulkActions ?? []).length > 0 && c.bulkUrl !== void 0, R = g.data.map((e) => e.id).filter((e) => e !== void 0), U = c.filters ?? [], J = U.filter((e) => e.type !== "chip"), $e = J.slice(0, ke), $ = J.slice(ke), F = (e) => (m.filters?.[e] ?? "") !== "", ee = $.filter((e) => F(e.key)).length, Fe = U.filter((e) => e.type === "chip" && F(e.key)), E = U.some((e) => F(e.key)) || !!m.search, te = qe(m);
  te.current = m;
  const k = (e) => {
    T([]), ve.get(window.location.pathname, dt(te.current, e), { preserveState: !0, preserveScroll: !0, replace: !0, ...c.only ? { only: c.only } : {} });
  }, ce = (e, n) => k({ filters: { ...m.filters, [e]: n === O ? "" : n } }), ne = () => k({ search: "", filters: b ? { trashed: "only" } : {} }), ae = () => k({ search: "", filters: { trashed: "only" } }), Ee = (e) => k({ sort: e.key, direction: m.sort === e.key && m.direction === "asc" ? "desc" : "asc" }), [le, Be] = Xe(), B = (e, n) => ve.post(c.bulkUrl, { action: e, ids: n }, { preserveScroll: !0, onSuccess: () => T([]) }), He = async (e) => {
    e.confirm && !await le(e.confirm, { confirmLabel: e.label, destructive: e.variant === "destructive" }) || B(e.key, w);
  }, _ = (e) => p && c.bulkActions.some((n) => n.key === e), Ke = async (e) => {
    await le({ title: l("Permanently delete :name?", { name: H(e) }), description: l("This can't be undone."), confirmLabel: l("Permanently delete"), destructive: !0 }) && B("force_delete", [e.id]);
  }, se = (e, n) => /* @__PURE__ */ a(xe, { value: m.filters?.[e.key] || O, onValueChange: (d) => ce(e.key, d), children: [
    /* @__PURE__ */ t(Ne, { className: n, "aria-label": e.label, children: /* @__PURE__ */ t(we, {}) }),
    /* @__PURE__ */ a(Ce, { children: [
      /* @__PURE__ */ t(q, { value: O, children: l(":filter: all", { filter: e.label }) }),
      e.options.filter((d) => d.value !== "").map((d) => /* @__PURE__ */ t(q, { value: d.value, children: d.label }, d.value))
    ] })
  ] }, e.key), H = (e) => ye(e[c.columns[0].key]), K = g.data.map((e) => b ? [] : c.rowMenu?.(e) ?? []), A = K.some((e) => e.length > 0), I = b && (_("restore") || _("force_delete")), Oe = S.length + (p ? 1 : 0) + (b ? 1 : 0) + (A || I ? 1 : 0), re = (e) => e.type === "number" ? "cm:text-right cm:tabular-nums" : void 0, Ve = (e, n) => typeof n == "string" && e.type !== "badge" && e.type !== "number" ? n : void 0, ie = (e, n) => n === 0 ? s.title : e.key === "actions" ? s.cell("actions") : s.field(e.label);
  return /* @__PURE__ */ a("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-4", children: [
    /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ t(Le, { value: m.search, onSearch: (e) => k({ search: e }), "aria-label": l("Search"), placeholder: c.searchPlaceholder ?? l("Search…") }),
      Fe.map((e) => /* @__PURE__ */ a("span", { className: "commerce-table-chip cm:inline-flex cm:h-9 cm:items-center cm:gap-1 cm:rounded-md cm:border cm:bg-muted/60 cm:pr-1 cm:pl-3 cm:text-sm", children: [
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
            children: /* @__PURE__ */ t(ue, { className: "cm:size-4" })
          }
        )
      ] }, e.key)),
      $e.map((e) => se(e, "cm:w-auto cm:min-w-40 cm:max-w-full")),
      $.length > 0 && /* @__PURE__ */ a(De, { children: [
        /* @__PURE__ */ t(_e, { asChild: !0, children: /* @__PURE__ */ a(i, { variant: "outline", children: [
          /* @__PURE__ */ t(Ge, {}),
          " ",
          l("More filters"),
          ee > 0 ? ` (${ee})` : ""
        ] }) }),
        /* @__PURE__ */ t(Ae, { align: "start", className: "cm:grid cm:w-80 cm:gap-2", children: $.map((e) => /* @__PURE__ */ a("label", { className: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e.label }),
          se(e, "cm:w-full")
        ] }, e.key)) })
      ] }),
      E && g.data.length > 0 && /* @__PURE__ */ a(i, { variant: "ghost", onClick: ne, children: [
        /* @__PURE__ */ t(ue, {}),
        " ",
        l("Clear filters")
      ] }),
      (D || c.trash && !b) && /* @__PURE__ */ a("div", { className: "cm:ml-auto cm:flex cm:items-center cm:gap-2", children: [
        c.trash && !b && /* @__PURE__ */ a(i, { variant: "ghost", onClick: ae, children: [
          /* @__PURE__ */ t(fe, {}),
          " ",
          l("Trash")
        ] }),
        D && /* @__PURE__ */ a(X, { children: [
          /* @__PURE__ */ t(Y, { asChild: !0, children: /* @__PURE__ */ a(i, { variant: "outline", children: [
            /* @__PURE__ */ t(Qe, {}),
            " ",
            l("Columns")
          ] }) }),
          /* @__PURE__ */ a(G, { align: "end", children: [
            /* @__PURE__ */ t(Se, { children: l("Show columns") }),
            c.columns.slice(1).map((e) => /* @__PURE__ */ t(
              Te,
              {
                checked: W(e),
                onSelect: (n) => n.preventDefault(),
                onCheckedChange: (n) => Ue(e.key, n),
                children: e.label
              },
              e.key
            ))
          ] })
        ] })
      ] }),
      p && w.length > 0 && /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", role: "region", "aria-label": l("Bulk actions"), children: [
        /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: l(":count selected", { count: ge(w.length) }) }),
        c.bulkActions.map((e) => /* @__PURE__ */ t(i, { type: "button", variant: e.variant === "destructive" ? "destructive" : "outline", onClick: () => He(e), children: e.label }, e.key))
      ] })
    ] }),
    c.columns.some((e) => e.type === "datetime") && /* @__PURE__ */ t(ot, {}),
    /* @__PURE__ */ a(h, { className: "cm:gap-0 cm:overflow-hidden cm:py-0", children: [
      /* @__PURE__ */ a(v, { ...s.table, className: `${s.table.className} cm:lg:max-2xl:[&_:is(th,td)]:px-3`, children: [
        /* @__PURE__ */ t(M, { className: "cm:bg-muted/60", ...s.group, children: /* @__PURE__ */ a(x, { className: "cm:hover:bg-transparent", ...s.row, children: [
          p && /* @__PURE__ */ t(N, { className: "cm:w-8", ...s.head("select"), children: /* @__PURE__ */ t(
            o,
            {
              "aria-label": l("Select all rows"),
              checked: R.length > 0 && w.length === R.length,
              onCheckedChange: (e) => T(e ? R : [])
            }
          ) }),
          S.map((e) => /* @__PURE__ */ t(N, { className: re(e), ...s.head(e.sortable ? "sort" : "plain"), "aria-sort": m.sort === e.key ? m.direction === "asc" ? "ascending" : "descending" : void 0, children: e.sortable ? /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              onClick: () => Ee(e),
              className: `${e.type === "number" ? "cm:-mr-2" : "cm:-ml-2"} cm:inline-flex cm:h-8 cm:items-center cm:gap-1 cm:rounded-md cm:px-2 cm:hover:bg-accent cm:hover:text-accent-foreground`,
              children: [
                e.label,
                m.sort === e.key ? m.direction === "asc" ? /* @__PURE__ */ t(We, { className: "cm:size-3" }) : /* @__PURE__ */ t(Je, { className: "cm:size-3" }) : /* @__PURE__ */ t(et, { className: "cm:size-3 cm:opacity-40" })
              ]
            }
          ) : e.label }, e.key)),
          b && /* @__PURE__ */ t(N, { ...s.head(), children: l("Deleted") }),
          (A || I) && /* @__PURE__ */ t(N, { className: "cm:w-px", ...s.head("actions"), children: /* @__PURE__ */ t("span", { className: "cm:sr-only", children: l("Actions") }) })
        ] }) }),
        /* @__PURE__ */ a(z, { ...s.group, children: [
          j && Array.from({ length: Math.max(g.data.length, 3) }, (e, n) => /* @__PURE__ */ a(x, { className: "cm:hover:bg-transparent", "aria-hidden": "true", ...s.row, children: [
            p && /* @__PURE__ */ t(y, { ...s.cell("select"), children: /* @__PURE__ */ t(f, { className: "cm:size-4" }) }),
            S.map((d, u) => /* @__PURE__ */ t(y, { ...ie(d, u), children: /* @__PURE__ */ t(f, { className: "cm:h-4 cm:w-24 cm:max-w-full" }) }, d.key)),
            b && /* @__PURE__ */ t(y, { ...s.field(l("Deleted")), children: /* @__PURE__ */ t(f, { className: "cm:h-4 cm:w-20" }) }),
            (A || I) && /* @__PURE__ */ t(y, { ...s.cell("actions") })
          ] }, `loading-${n}`)),
          !j && g.data.length === 0 && /* @__PURE__ */ t(x, { className: "cm:hover:bg-transparent", ...s.row, children: /* @__PURE__ */ t(y, { colSpan: Oe, className: "cm:h-24 cm:text-center cm:text-muted-foreground", ...s.cell("empty"), children: /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-3", children: [
            E ? /* @__PURE__ */ t(Pe, { onClear: ne }) : b ? l("The trash is empty.") : c.items ? l("No :resource yet.", { resource: c.items }) : l("Nothing here yet."),
            !E && !b && c.emptyAction,
            !b && c.trash && /* @__PURE__ */ t(Me, { count: c.trash.count, onShow: ae })
          ] }) }) }),
          !j && g.data.map((e, n) => {
            const d = c.rowHref?.(e) ?? null, u = e.id, oe = typeof e.deleted_at == "string" ? e.deleted_at : null;
            return /* @__PURE__ */ a(
              x,
              {
                "data-state": u !== void 0 && w.includes(u) ? "selected" : void 0,
                "data-selectable": p ? "" : void 0,
                className: [b ? "cm:text-muted-foreground" : "", c.rowClassName?.(e) ?? ""].join(" ").trim() || void 0,
                ...s.row,
                children: [
                  p && /* @__PURE__ */ t(y, { ...s.cell("select"), children: u !== void 0 && /* @__PURE__ */ t(
                    o,
                    {
                      "aria-label": l("Select :name", { name: H(e) }),
                      checked: w.includes(u),
                      onCheckedChange: (r) => T((C) => r ? [...C, u] : C.filter((P) => P !== u))
                    }
                  ) }),
                  S.map((r, C) => {
                    const P = c.renderCell?.(e, r), L = e[r.key], me = P === void 0 ? r.type === "number" && typeof L == "number" ? ge(L) : ye(L) : P, de = d && C === 0 ? /* @__PURE__ */ t(pe, { href: d, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: me }) : me, he = e[`${r.key}_note`];
                    return /* @__PURE__ */ a(y, { className: re(r), ...ie(r, C), children: [
                      r.wrap ? /* @__PURE__ */ t("div", { className: "cm:lg:min-w-36 cm:lg:max-w-72 cm:lg:whitespace-normal", children: de }) : /* @__PURE__ */ t(it, { name: C === 0, text: Ve(r, L), children: de }),
                      typeof he == "string" && /* @__PURE__ */ t("div", { className: "cm:text-xs cm:text-muted-foreground", children: he })
                    ] }, r.key);
                  }),
                  b && /* @__PURE__ */ t(y, { title: nt(oe), ...s.field(l("Deleted")), children: rt(oe, { timeZone: ct(), locale: tt() }) }),
                  I && /* @__PURE__ */ t(y, { className: "cm:w-px", ...s.cell("trash-actions"), children: /* @__PURE__ */ a("div", { className: "cm:flex cm:items-center cm:justify-end cm:gap-2", children: [
                    _("restore") && /* @__PURE__ */ a(i, { type: "button", variant: "outline", size: "sm", onClick: () => B("restore", [u]), children: [
                      /* @__PURE__ */ t(at, {}),
                      " ",
                      l("Restore")
                    ] }),
                    _("force_delete") && (typeof e.kept == "string" ? /* @__PURE__ */ t("span", { className: "cm:text-xs", children: e.kept }) : /* @__PURE__ */ a(i, { type: "button", variant: "ghost", size: "sm", className: "cm:text-destructive cm:hover:text-destructive", onClick: () => {
                      Ke(e);
                    }, children: [
                      /* @__PURE__ */ t(fe, {}),
                      " ",
                      l("Permanently delete")
                    ] }))
                  ] }) }),
                  A && /* @__PURE__ */ t(y, { className: "cm:w-px", ...s.cell("actions"), children: K[n].length > 0 && /* @__PURE__ */ a(X, { children: [
                    /* @__PURE__ */ t(Y, { asChild: !0, children: /* @__PURE__ */ t(i, { type: "button", variant: "ghost", size: "icon", className: "cm:size-8", "aria-label": l("Actions for :title", { title: H(e) }), children: /* @__PURE__ */ t(lt, {}) }) }),
                    /* @__PURE__ */ t(G, { align: "end", onCloseAutoFocus: (r) => {
                      document.querySelector('[role="dialog"][data-state="open"]') && r.preventDefault();
                    }, children: K[n].map((r) => r.href ? /* @__PURE__ */ t(Q, { asChild: !0, children: /* @__PURE__ */ t(pe, { href: r.href, children: r.label }) }, r.label) : /* @__PURE__ */ t(Q, { onSelect: r.onSelect, children: r.label }, r.label)) })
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
        Ie,
        {
          from: g.from,
          to: g.to,
          total: g.total,
          page: g.current_page,
          pages: g.last_page,
          prevUrl: g.prev_page_url,
          nextUrl: g.next_page_url,
          perPage: { value: m.perPage, options: mt, onChange: (e) => k({ perPage: e }) }
        }
      ) })
    ] }),
    Be
  ] });
}
export {
  xt as D,
  dt as t
};
