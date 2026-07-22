"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  deleteGenerations,
  downloadBlob,
  importFiles,
  listGenerations,
  listMembers,
  setFavorite,
  setTags,
} from "@/lib/data/generations";
import { subscribeToGenerations } from "@/lib/data/realtime";
import { scopeTitle } from "@/lib/dates";
import type { CopyChoice, Density, Generation, Member, Scope } from "@/lib/types";
import Sidebar from "./Sidebar";
import Grid from "./Grid";
import Lightbox from "./Lightbox";
import {
  ActionBar,
  BulkDeleteModal,
  CopyChooserModal,
  FolderConfirmModal,
  TagEditModal,
  Toast,
} from "./Modals";
import { CheckSquareIcon, ComfyIcon, CompactIcon, MenuIcon, SearchIcon } from "./icons";

const ACCENT = "#37dcc8";
const MOBILE_BREAKPOINT = 820;

export default function ArchiveApp({
  userId,
  displayName,
  email,
  avatarUrl,
}: {
  userId: string;
  displayName: string;
  email: string;
  avatarUrl: string;
}) {
  const supabase = useMemo(() => createClient(), []);

  const [generations, setGenerations] = useState<Generation[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  const [scope, setScope] = useState<Scope>("all");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [ownerFilter, setOwnerFilter] = useState("everyone");
  const [query, setQuery] = useState("");
  const [density, setDensity] = useState<Density>("278px");

  const [selected, setSelected] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [chosen, setChosen] = useState<Record<string, boolean>>({});
  const [confirmBulk, setConfirmBulk] = useState(false);

  const [editTags, setEditTags] = useState(false);
  const [copyMenu, setCopyMenu] = useState<string | null>(null);
  const [importMenu, setImportMenu] = useState(false);
  const [folderConfirm, setFolderConfirm] = useState(false);
  const [importing, setImporting] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [vw, setVw] = useState(1280);
  const [toast, setToast] = useState("");

  const folderInputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userToggled = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1900);
  }, []);

  /* ------------------------------------------------------------------ */
  /* Load + responsive                                                   */

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [gens, mems] = await Promise.all([
          listGenerations(supabase),
          listMembers(supabase),
        ]);
        if (!cancelled) {
          setGenerations(gens);
          setMembers(mems);
        }
      } catch {
        if (!cancelled) showToast("Couldn’t load your archive");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [supabase, showToast]);

  // Live changes from every member. Handlers reconcile with server truth using
  // functional updates, so they compose with the optimistic updates elsewhere:
  // an insert we already applied locally is deduped by id, and an update/delete
  // we already reflected is a no-op.
  useEffect(() => {
    return subscribeToGenerations(supabase, {
      onInsert: (gen) =>
        setGenerations((prev) => (prev.some((g) => g.id === gen.id) ? prev : [gen, ...prev])),
      onUpdate: (row) =>
        setGenerations((prev) =>
          prev.map((g) =>
            g.id === row.id ? { ...g, favorite: row.favorite, tags: row.tags || [] } : g,
          ),
        ),
      onDelete: (id) => setGenerations((prev) => prev.filter((g) => g.id !== id)),
    });
  }, [supabase]);

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setVw(w);
      setSidebarOpen((open) => (w <= MOBILE_BREAKPOINT ? false : userToggled.current ? open : true));
    };

    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // The folder picker needs non-standard attributes React won't render directly.
  useEffect(() => {
    const el = folderInputRef.current;
    if (el) {
      el.setAttribute("webkitdirectory", "");
      el.setAttribute("directory", "");
    }
  }, []);

  const isMobile = vw <= MOBILE_BREAKPOINT;
  const open = isMobile ? sidebarOpen : true;

  /* ------------------------------------------------------------------ */
  /* Derived data                                                        */

  const visible = useMemo(
    () => (ownerFilter === "everyone" ? generations : generations.filter((g) => g.userId === ownerFilter)),
    [generations, ownerFilter],
  );

  const filtered = useMemo(() => {
    let imgs = visible;

    if (scope === "fav") imgs = imgs.filter((im) => im.favorite);
    else if (scope !== "all") imgs = imgs.filter((im) => im.dateKey.startsWith(scope));

    const q = query.trim().toLowerCase();
    if (q) {
      imgs = imgs.filter(
        (im) =>
          im.prompt.toLowerCase().includes(q) ||
          im.tags.join(" ").toLowerCase().includes(q) ||
          im.charPrompts.join(" ").toLowerCase().includes(q) ||
          im.model.toLowerCase().includes(q),
      );
    }

    return [...imgs].sort((a, b) =>
      a.dateKey < b.dateKey ? 1 : a.dateKey > b.dateKey ? -1 : a.time < b.time ? 1 : -1,
    );
  }, [visible, scope, query]);

  const selIdx = selected == null ? -1 : filtered.findIndex((im) => im.id === selected);
  const selGen = selIdx >= 0 ? filtered[selIdx] : null;

  const chosenList = useMemo(() => filtered.filter((im) => chosen[im.id]), [filtered, chosen]);
  const chosenCount = chosenList.length;
  const allChosen = filtered.length > 0 && filtered.every((im) => chosen[im.id]);

  const favCount = visible.filter((im) => im.favorite).length;

  const ownerById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  // Attribution on cards only earns its space when the view mixes people.
  const showOwners = ownerFilter === "everyone" && members.length > 1;

  const info = useMemo(() => {
    const n = filtered.length;
    const cnt = `${n} generation${n === 1 ? "" : "s"}`;

    // Name the archive being viewed, so a filtered view is never ambiguous.
    const whose =
      ownerFilter === "everyone"
        ? null
        : ownerFilter === userId
          ? "your archive"
          : `${ownerById.get(ownerFilter)?.displayName ?? "member"}’s archive`;

    if (scope === "all")
      return {
        title: "All generations",
        sub: whose ? `${cnt} in ${whose}` : `${cnt} across every archive`,
      };
    if (scope === "fav")
      return { title: "Favorites", sub: whose ? `${n} starred in ${whose}` : `${n} starred` };

    return { title: scopeTitle(scope), sub: whose ? `${cnt} in ${whose}` : cnt };
  }, [scope, filtered.length, ownerFilter, userId, ownerById]);

  /* ------------------------------------------------------------------ */
  /* Actions                                                             */

  const copy = useCallback(
    (text: string, msg: string) => {
      try {
        navigator.clipboard?.writeText(text);
      } catch {
        // Clipboard needs a secure context; the toast would lie, so stay quiet.
      }
      showToast(msg);
    },
    [showToast],
  );

  const handleFiles = useCallback(
    async (fileList: FileList) => {
      setImportMenu(false);
      setImporting(true);

      try {
        const { added, duplicates, failed } = await importFiles(supabase, userId, fileList);

        if (added.length) {
          setGenerations((prev) => [...added, ...prev]);
          setScope("all");
        }

        const parts: string[] = [];
        if (added.length) parts.push(`${added.length} image${added.length > 1 ? "s" : ""} imported`);
        if (duplicates)
          parts.push(`${duplicates} duplicate${duplicates > 1 ? "s" : ""} skipped`);
        if (failed) parts.push(`${failed} failed`);

        if (!added.length && duplicates && !failed) {
          showToast(duplicates === 1 ? "Already in your archive" : `All ${duplicates} already in your archive`);
        } else {
          showToast(parts.join(" · ") || "No images found");
        }
      } catch {
        showToast("Import failed");
      } finally {
        setImporting(false);
      }
    },
    [supabase, userId, showToast],
  );

  const toggleFav = useCallback(
    async (im: Generation) => {
      const next = !im.favorite;
      setGenerations((prev) =>
        prev.map((g) => (g.id === im.id ? { ...g, favorite: next } : g)),
      );

      try {
        await setFavorite(supabase, im.id, next);
      } catch {
        setGenerations((prev) =>
          prev.map((g) => (g.id === im.id ? { ...g, favorite: !next } : g)),
        );
        showToast("Couldn’t update favorite");
      }
    },
    [supabase, showToast],
  );

  const saveTags = useCallback(
    async (im: Generation, raw: string) => {
      const tags = raw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const before = im.tags;
      setGenerations((prev) => prev.map((g) => (g.id === im.id ? { ...g, tags } : g)));
      setEditTags(false);

      try {
        await setTags(supabase, im.id, tags);
        showToast("Tags saved");
      } catch {
        setGenerations((prev) => prev.map((g) => (g.id === im.id ? { ...g, tags: before } : g)));
        showToast("Couldn’t save tags");
      }
    },
    [supabase, showToast],
  );

  const removeGenerations = useCallback(
    async (items: Generation[]) => {
      if (!items.length) return;
      const ids = new Set(items.map((i) => i.id));

      try {
        await deleteGenerations(supabase, items);
        setGenerations((prev) => prev.filter((g) => !ids.has(g.id)));
        showToast(`${items.length} image${items.length > 1 ? "s" : ""} deleted`);
      } catch {
        showToast("Couldn’t delete");
      }
    },
    [supabase, showToast],
  );

  const triggerDownload = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const downloadChosen = useCallback(async () => {
    if (!chosenList.length) return;
    showToast(`Downloading ${chosenList.length} image${chosenList.length > 1 ? "s" : ""}`);

    let i = 0;
    for (const im of chosenList) {
      const blob = await downloadBlob(supabase, im);
      if (!blob) continue;
      const ext = blob.type?.split("/")[1] || "png";
      const base = `${im.tags[0] ? im.tags[0].replace(/[^\w-]+/g, "_") : "nai"}_${im.dateKey}_${++i}`;
      triggerDownload(blob, `${base}.${ext}`);
      await new Promise((r) => setTimeout(r, 250));
    }

    setSelectMode(false);
    setChosen({});
  }, [chosenList, supabase, showToast]);

  const doCopy = useCallback(
    (im: Generation) => {
      if (im.charPrompts.length) setCopyMenu(im.id);
      else copy(im.prompt, "Prompt copied");
    },
    [copy],
  );

  const onCopyChoice = useCallback(
    (choice: CopyChoice) => {
      const im = generations.find((g) => g.id === copyMenu);
      setCopyMenu(null);
      if (!im) return;

      if (choice === "main") copy(im.prompt, "Main prompt copied");
      else if (choice === "char") copy(im.charPrompts.join("\n"), "Character prompt copied");
      else copy([im.prompt, ...im.charPrompts].join("\n\n"), "Full prompt copied");
    },
    [generations, copyMenu, copy],
  );

  const closeLightbox = () => {
    setSelected(null);
    setConfirmDelete(false);
    setEditTags(false);
  };

  const step = (delta: number) => {
    if (selIdx < 0 || !filtered.length) return;
    const next = (selIdx + delta + filtered.length) % filtered.length;
    setSelected(filtered[next].id);
    setConfirmDelete(false);
    setEditTags(false);
  };

  // Keyboard nav for the lightbox.
  useEffect(() => {
    if (!selGen) return;

    const onKey = (e: KeyboardEvent) => {
      if (editTags) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /* ------------------------------------------------------------------ */
  /* Render                                                              */

  const comfy = density !== "188px";
  const colWidth = isMobile ? (comfy ? "46%" : "31%") : density;
  const canBulkDelete = chosenList.some((im) => im.userId === userId);

  const densityBtn = (active: boolean): React.CSSProperties => ({
    width: 30,
    height: 26,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 7,
    cursor: "pointer",
    color: active ? ACCENT : "#6b7385",
    background: active ? "rgba(55,220,200,.13)" : "transparent",
  });

  return (
    <div style={{ display: "flex", height: "100vh", width: "100%", overflow: "hidden", background: "#08090d" }}>
      {isMobile && open && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 44,
            background: "rgba(4,5,8,.6)",
            backdropFilter: "blur(2px)",
            animation: "naiFade .2s ease both",
          }}
        />
      )}

      <Sidebar
        images={visible}
        scope={scope}
        expanded={expanded}
        totalCount={visible.length}
        favCount={favCount}
        members={members}
        ownerFilter={ownerFilter}
        currentUserId={userId}
        displayName={displayName}
        email={email}
        avatarUrl={avatarUrl}
        onToast={showToast}
        isMobile={isMobile}
        open={open}
        importing={importing}
        importMenu={importMenu}
        folderInputRef={folderInputRef}
        onSelectScope={(key) => {
          setScope(key);
          if (isMobile) setSidebarOpen(false);
        }}
        onSelectExpand={(key) => {
          setScope(key);
          setExpanded((e) => ({ ...e, [key]: true }));
          if (isMobile) setSidebarOpen(false);
        }}
        onToggleNode={(key) => setExpanded((e) => ({ ...e, [key]: !e[key] }))}
        onOwnerFilter={setOwnerFilter}
        onToggleSidebar={() => {
          userToggled.current = true;
          setSidebarOpen((o) => !o);
        }}
        onFilesPicked={handleFiles}
        onToggleImportMenu={() => setImportMenu((m) => !m)}
        onImportFolder={() => {
          setImportMenu(false);
          setFolderConfirm(true);
        }}
      />

      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          background: "radial-gradient(120% 90% at 100% 0%, #0d1016 0%, #08090d 55%)",
        }}
      >
        <header
          style={{
            flex: "none",
            padding: isMobile ? "16px 16px 14px" : "22px 30px 18px",
            borderBottom: "1px solid rgba(255,255,255,.05)",
            display: "flex",
            alignItems: "flex-end",
            gap: "20px 24px",
            flexWrap: "wrap",
          }}
        >
          {isMobile && (
            <div
              onClick={() => {
                userToggled.current = true;
                setSidebarOpen((o) => !o);
              }}
              title="Open sidebar"
              className="nai-menu-btn"
              style={{
                width: 40,
                height: 40,
                flex: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,.09)",
                background: "#0e1118",
                color: "#c6ccd8",
                cursor: "pointer",
                alignSelf: "center",
              }}
            >
              <MenuIcon />
            </div>
          )}

          <div style={{ minWidth: 160, flex: "1 1 220px" }}>
            <div
              style={{
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontSize: 25,
                fontWeight: 700,
                letterSpacing: "-.02em",
                lineHeight: 1.1,
              }}
            >
              {info.title}
            </div>
            <div style={{ fontSize: 13, color: "#6b7385", marginTop: 5, fontWeight: 500 }}>
              {loading ? "Loading…" : info.sub}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flex: "1 1 auto",
              justifyContent: "flex-end",
              minWidth: 0,
            }}
          >
            <div
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                flex: "1 1 180px",
                maxWidth: 250,
                minWidth: 150,
              }}
            >
              <SearchIcon
                style={{ position: "absolute", left: 11, pointerEvents: "none", color: "#5a6273" }}
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search prompts"
                className="nai-input"
                style={{
                  width: "100%",
                  padding: "9px 12px 9px 34px",
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,.09)",
                  background: "#0e1118",
                  color: "#e7eaf0",
                  fontFamily: "var(--font-manrope), sans-serif",
                  fontSize: 12.5,
                  outline: "none",
                }}
              />
            </div>

            <div
              onClick={() => {
                setSelectMode((m) => !m);
                setChosen({});
                setConfirmBulk(false);
              }}
              title="Select images"
              className="nai-hover-bright-1"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                padding: "9px 13px",
                borderRadius: 10,
                border: `1px solid ${selectMode ? "rgba(55,220,200,.4)" : "rgba(255,255,255,.09)"}`,
                background: selectMode ? "rgba(55,220,200,.13)" : "#0e1118",
                color: selectMode ? ACCENT : "#c6ccd8",
                fontFamily: "var(--font-manrope), sans-serif",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <CheckSquareIcon />
              Select
            </div>

            <div
              style={{
                display: "flex",
                padding: 3,
                borderRadius: 10,
                background: "#0e1118",
                border: "1px solid rgba(255,255,255,.09)",
                gap: 2,
              }}
            >
              <div onClick={() => setDensity("278px")} title="Comfortable" style={densityBtn(comfy)}>
                <ComfyIcon />
              </div>
              <div onClick={() => setDensity("188px")} title="Compact" style={densityBtn(!comfy)}>
                <CompactIcon />
              </div>
            </div>
          </div>
        </header>

        <div className="nai-scroll" style={{ flex: 1, overflowY: "auto" }}>
          <Grid
            images={filtered}
            archiveEmpty={visible.length === 0}
            colWidth={colWidth}
            gridPad={isMobile ? "16px 16px 90px" : "22px 30px 70px"}
            selectMode={selectMode}
            chosen={chosen}
            currentUserId={userId}
            ownerById={ownerById}
            showOwners={showOwners}
            onOpen={setSelected}
            onToggleChosen={(id) =>
              setChosen((c) => {
                const next = { ...c };
                if (next[id]) delete next[id];
                else next[id] = true;
                return next;
              })
            }
            onToggleFav={toggleFav}
            onCopy={doCopy}
          />
        </div>
      </main>

      {selGen && (
        <Lightbox
          gen={selGen}
          index={selIdx}
          total={filtered.length}
          isMobile={isMobile}
          isOwner={selGen.userId === userId}
          owner={ownerById.get(selGen.userId)}
          confirming={confirmDelete}
          onViewOwnerArchive={() => {
            setOwnerFilter(selGen.userId);
            setScope("all");
            closeLightbox();
          }}
          onClose={closeLightbox}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          onToggleFav={() => toggleFav(selGen)}
          onCopyPrompt={() => doCopy(selGen)}
          onCopySeed={() => copy(String(selGen.seed ?? "—"), "Seed copied")}
          onStartEditTags={() => setEditTags(true)}
          onRequestDelete={() => setConfirmDelete(true)}
          onCancelDelete={() => setConfirmDelete(false)}
          onConfirmDelete={() => {
            const target = selGen;
            closeLightbox();
            removeGenerations([target]);
          }}
        />
      )}

      {folderConfirm && (
        <FolderConfirmModal
          onCancel={() => setFolderConfirm(false)}
          onChoose={() => {
            setFolderConfirm(false);
            folderInputRef.current?.click();
          }}
        />
      )}

      {selGen && editTags && (
        <TagEditModal
          initial={selGen.tags.join(", ")}
          hasTags={selGen.tags.length > 0}
          onCancel={() => setEditTags(false)}
          onSave={(value) => saveTags(selGen, value)}
        />
      )}

      {copyMenu && <CopyChooserModal onClose={() => setCopyMenu(null)} onPick={onCopyChoice} />}

      {selectMode && (
        <ActionBar
          count={chosenCount}
          allChosen={allChosen}
          canDelete={canBulkDelete}
          left={isMobile || !open ? "50%" : "calc(272px + (100% - 272px)/2)"}
          onSelectAll={() =>
            setChosen(() => {
              if (allChosen) return {};
              const next: Record<string, boolean> = {};
              filtered.forEach((im) => {
                next[im.id] = true;
              });
              return next;
            })
          }
          onDownload={downloadChosen}
          onDelete={() => setConfirmBulk(true)}
          onDone={() => {
            setSelectMode(false);
            setChosen({});
            setConfirmBulk(false);
          }}
        />
      )}

      {confirmBulk && (
        <BulkDeleteModal
          count={chosenList.filter((im) => im.userId === userId).length}
          onCancel={() => setConfirmBulk(false)}
          onConfirm={() => {
            // RLS would reject other members' rows anyway — filter so the
            // whole batch doesn't fail on one foreign row.
            const mine = chosenList.filter((im) => im.userId === userId);
            setConfirmBulk(false);
            setSelectMode(false);
            setChosen({});
            removeGenerations(mine);
          }}
        />
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}
