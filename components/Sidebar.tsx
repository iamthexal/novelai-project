"use client";

import { useMemo, useRef } from "react";
import type { Generation, Member, Scope } from "@/lib/types";
import { MONTHS } from "@/lib/dates";
import AccountBox from "./AccountBox";
import {
  ChevronDown,
  ChevronRight,
  CollapseIcon,
  FolderIcon,
  GridIcon,
  ImageIcon,
  StarIcon,
  UploadIcon,
} from "./icons";

const ACCENT = "#37dcc8";

type TreeDay = { key: string; label: string; count: number };
type TreeMonth = { key: string; label: string; count: number; days: TreeDay[] };
type TreeYear = { key: string; label: string; count: number; months: TreeMonth[] };

function buildTree(imgs: Generation[]): TreeYear[] {
  const yMap: Record<string, Record<string, Record<string, number>>> = {};

  imgs.forEach((im) => {
    const [y, mm, dd] = im.dateKey.split("-");
    yMap[y] ||= {};
    yMap[y][mm] ||= {};
    yMap[y][mm][dd] = (yMap[y][mm][dd] || 0) + 1;
  });

  return Object.keys(yMap)
    .sort()
    .reverse()
    .map((y) => {
      const months = Object.keys(yMap[y])
        .sort()
        .reverse()
        .map((mm) => {
          const days = Object.keys(yMap[y][mm])
            .sort()
            .reverse()
            .map((dd) => ({
              key: `${y}-${mm}-${dd}`,
              label: `${MONTHS[+mm - 1]} ${+dd}`,
              count: yMap[y][mm][dd],
            }));

          return {
            key: `${y}-${mm}`,
            label: MONTHS[+mm - 1],
            count: days.reduce((a, b) => a + b.count, 0),
            days,
          };
        });

      return {
        key: y,
        label: y,
        count: months.reduce((a, b) => a + b.count, 0),
        months,
      };
    });
}

type Props = {
  images: Generation[];
  scope: Scope;
  expanded: Record<string, boolean>;
  totalCount: number;
  favCount: number;
  members: Member[];
  ownerFilter: string;
  currentUserId: string;
  displayName: string;
  email: string;
  avatarUrl: string;
  onToast: (msg: string) => void;
  isMobile: boolean;
  open: boolean;
  importing: boolean;
  onSelectScope: (key: Scope) => void;
  onSelectExpand: (key: Scope) => void;
  onToggleNode: (key: string) => void;
  onOwnerFilter: (id: string) => void;
  onToggleSidebar: () => void;
  onFilesPicked: (files: FileList) => void;
  importMenu: boolean;
  onToggleImportMenu: () => void;
  onImportFolder: () => void;
  folderInputRef: React.RefObject<HTMLInputElement | null>;
};

export default function Sidebar({
  images,
  scope,
  expanded,
  totalCount,
  favCount,
  members,
  ownerFilter,
  currentUserId,
  displayName,
  email,
  avatarUrl,
  onToast,
  isMobile,
  open,
  importing,
  onSelectScope,
  onSelectExpand,
  onToggleNode,
  onOwnerFilter,
  onToggleSidebar,
  onFilesPicked,
  importMenu,
  onToggleImportMenu,
  onImportFolder,
  folderInputRef,
}: Props) {
  const singleRef = useRef<HTMLInputElement>(null);
  const tree = useMemo(() => buildTree(images), [images]);

  const asideBase: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    background: "#0c0e14",
    transition: "transform .26s ease, width .26s ease",
  };

  const asideStyle: React.CSSProperties = isMobile
    ? {
        ...asideBase,
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 45,
        width: "min(300px,86vw)",
        borderRight: "1px solid rgba(255,255,255,.06)",
        boxShadow: open ? "0 0 60px rgba(0,0,0,.6)" : "none",
        transform: `translateX(${open ? "0" : "-102%"})`,
      }
    : {
        ...asideBase,
        width: 272,
        flex: "none",
        borderRight: "1px solid rgba(255,255,255,.06)",
        transform: "none",
      };

  const quickRow = (active: boolean): React.CSSProperties => ({
    display: "flex",
    alignItems: "center",
    gap: 11,
    padding: "9px 12px",
    borderRadius: 9,
    cursor: "pointer",
    fontSize: 13.5,
    fontWeight: 600,
    color: active ? ACCENT : "#c6ccd8",
    background: active ? "rgba(55,220,200,.1)" : "transparent",
  });

  return (
    <aside style={asideStyle}>
      <div style={{ display: "flex", alignItems: "center", gap: 11, padding: "22px 22px 18px" }}>
        <div style={{ lineHeight: 1.15, flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontFamily: "var(--font-space-grotesk), sans-serif",
              fontWeight: 700,
              fontSize: 15.5,
              letterSpacing: "-.01em",
            }}
          >
            Archive
          </div>
          <div style={{ fontSize: 11, color: "#6b7385", fontWeight: 500 }}>
            NovelAI generations
          </div>
        </div>
        {isMobile && (
          <div
            onClick={onToggleSidebar}
            title="Close sidebar"
            className="nai-hover-tile"
            style={{
              width: 30,
              height: 30,
              flex: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 8,
              cursor: "pointer",
              color: "#6b7385",
            }}
          >
            <CollapseIcon />
          </div>
        )}
      </div>

      <div style={{ padding: "0 12px 6px", display: "flex", flexDirection: "column", gap: 2 }}>
        <div
          onClick={() => onSelectScope("all")}
          className="nai-hover-row"
          style={quickRow(scope === "all")}
        >
          <GridIcon />
          <span style={{ flex: 1 }}>All generations</span>
          <span style={{ fontSize: 11.5, color: "#5a6273", fontWeight: 600 }}>{totalCount}</span>
        </div>
        <div
          onClick={() => onSelectScope("fav")}
          className="nai-hover-row"
          style={quickRow(scope === "fav")}
        >
          <StarIcon />
          <span style={{ flex: 1 }}>Favorites</span>
          <span style={{ fontSize: 11.5, color: "#5a6273", fontWeight: 600 }}>{favCount}</span>
        </div>
      </div>

      {members.length > 1 && (
        <div style={{ padding: "10px 12px 4px" }}>
          <div
            style={{
              fontSize: 10.5,
              letterSpacing: ".13em",
              fontWeight: 700,
              color: "#4f5666",
              padding: "6px 10px 8px",
            }}
          >
            ARCHIVE
          </div>
          <select
            value={ownerFilter}
            onChange={(e) => onOwnerFilter(e.target.value)}
            className="nai-sel"
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: 9,
              border: "1px solid rgba(255,255,255,.09)",
              background: "#0e1118",
              color: "#c6ccd8",
              fontFamily: "var(--font-manrope), sans-serif",
              fontSize: 12.5,
              fontWeight: 600,
              outline: "none",
              cursor: "pointer",
            }}
          >
            <option value="everyone">Everyone</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id === currentUserId ? `${m.displayName} (you)` : m.displayName}
              </option>
            ))}
          </select>
        </div>
      )}

      <div
        style={{
          padding: "16px 22px 8px",
          fontSize: 10.5,
          letterSpacing: ".13em",
          fontWeight: 700,
          color: "#4f5666",
        }}
      >
        BROWSE BY DATE
      </div>

      <div className="nai-scroll" style={{ flex: 1, overflowY: "auto", padding: "0 8px 18px" }}>
        {tree.map((yr) => {
          const yOn = scope === yr.key;
          const yExp = !!expanded[yr.key];

          return (
            <div key={yr.key} style={{ marginBottom: 2 }}>
              <div
                onClick={() => onSelectExpand(yr.key)}
                className="nai-hover-row-soft"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 8px 8px 6px",
                  borderRadius: 8,
                  cursor: "pointer",
                  background: yOn ? "rgba(55,220,200,.1)" : "transparent",
                }}
              >
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleNode(yr.key);
                  }}
                  className="nai-hover-tile"
                  style={{
                    width: 20,
                    height: 20,
                    flex: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#6b7385",
                    borderRadius: 5,
                  }}
                >
                  {yExp ? <ChevronDown /> : <ChevronRight />}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-space-grotesk), sans-serif",
                    flex: 1,
                    fontSize: 14,
                    fontWeight: 600,
                    color: yOn ? ACCENT : "#e7eaf0",
                  }}
                >
                  {yr.label}
                </span>
                <span style={{ fontSize: 11, color: "#565e6f", fontWeight: 600 }}>{yr.count}</span>
              </div>

              {yExp && (
                <div style={{ margin: "1px 0 4px" }}>
                  {yr.months.map((mo) => {
                    const mOn = scope === mo.key;
                    const mExp = !!expanded[mo.key];

                    return (
                      <div key={mo.key}>
                        <div
                          onClick={() => onSelectExpand(mo.key)}
                          className="nai-hover-row-soft"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "6.5px 8px 6.5px 12px",
                            marginLeft: 14,
                            borderRadius: 8,
                            cursor: "pointer",
                            background: mOn ? "rgba(55,220,200,.1)" : "transparent",
                          }}
                        >
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleNode(mo.key);
                            }}
                            className="nai-hover-tile"
                            style={{
                              width: 18,
                              height: 18,
                              flex: "none",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#5a6273",
                              borderRadius: 5,
                            }}
                          >
                            {mExp ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
                          </span>
                          <span
                            style={{
                              flex: 1,
                              fontSize: 13,
                              fontWeight: 600,
                              color: mOn ? ACCENT : "#c6ccd8",
                            }}
                          >
                            {mo.label}
                          </span>
                          <span style={{ fontSize: 10.5, color: "#4f5666", fontWeight: 600 }}>
                            {mo.count}
                          </span>
                        </div>

                        {mExp && (
                          <div style={{ margin: "1px 0 3px" }}>
                            {mo.days.map((dy) => {
                              const dOn = scope === dy.key;
                              return (
                                <div
                                  key={dy.key}
                                  onClick={() => onSelectScope(dy.key)}
                                  className="nai-hover-row-soft"
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 9,
                                    padding: "6px 10px 6px 40px",
                                    borderRadius: 8,
                                    cursor: "pointer",
                                    background: dOn ? "rgba(55,220,200,.1)" : "transparent",
                                  }}
                                >
                                  <span
                                    style={{
                                      width: 5,
                                      height: 5,
                                      borderRadius: "50%",
                                      flex: "none",
                                      background: dOn ? ACCENT : "rgba(255,255,255,.22)",
                                    }}
                                  />
                                  <span
                                    style={{
                                      flex: 1,
                                      fontSize: 12.5,
                                      fontWeight: dOn ? 700 : 500,
                                      color: dOn ? ACCENT : "#a3aabb",
                                    }}
                                  >
                                    {dy.label}
                                  </span>
                                  <span
                                    style={{ fontSize: 10.5, color: "#4f5666", fontWeight: 600 }}
                                  >
                                    {dy.count}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <input
        type="file"
        accept="image/*"
        multiple
        ref={singleRef}
        onChange={(e) => {
          const fl = e.target.files;
          e.target.value = "";
          if (fl) onFilesPicked(fl);
        }}
        style={{ display: "none" }}
      />
      <input
        type="file"
        accept="image/*"
        multiple
        ref={folderInputRef}
        onChange={(e) => {
          const fl = e.target.files;
          e.target.value = "";
          if (fl) onFilesPicked(fl);
        }}
        style={{ display: "none" }}
      />

      <div style={{ borderTop: "1px solid rgba(255,255,255,.06)" }}>
        <AccountBox
          displayName={displayName}
          email={email}
          avatarUrl={avatarUrl}
          onToast={onToast}
        />
      </div>

      <div style={{ padding: 12, position: "relative" }}>
        {importMenu && (
          <div
            style={{
              position: "absolute",
              left: 12,
              right: 12,
              bottom: 60,
              background: "#151a24",
              border: "1px solid rgba(255,255,255,.1)",
              borderRadius: 12,
              padding: 6,
              boxShadow: "0 16px 44px rgba(0,0,0,.55)",
              animation: "naiPop .14s ease both",
              zIndex: 10,
            }}
          >
            <div
              onClick={() => {
                onToggleImportMenu();
                singleRef.current?.click();
              }}
              className="nai-hover-menu"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 11,
                padding: "10px 11px",
                borderRadius: 9,
                cursor: "pointer",
                color: "#e7eaf0",
              }}
            >
              <ImageIcon style={{ color: ACCENT }} />
              <div style={{ lineHeight: 1.3 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>Single image(s)</div>
                <div style={{ fontSize: 10.5, color: "#6b7385" }}>Pick one or more files</div>
              </div>
            </div>
            <div
              onClick={onImportFolder}
              className="nai-hover-menu"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 11,
                padding: "10px 11px",
                borderRadius: 9,
                cursor: "pointer",
                color: "#e7eaf0",
              }}
            >
              <FolderIcon style={{ color: ACCENT }} />
              <div style={{ lineHeight: 1.3 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>Whole folder</div>
                <div style={{ fontSize: 10.5, color: "#6b7385" }}>Auto-import everything inside</div>
              </div>
            </div>
          </div>
        )}

        <div
          onClick={importing ? undefined : onToggleImportMenu}
          className="nai-hover-bright"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: 10,
            borderRadius: 10,
            cursor: importing ? "default" : "pointer",
            fontSize: 12.5,
            fontWeight: 600,
            color: "#0a2925",
            background: "linear-gradient(140deg,#37dcc8,#2fbcb0)",
            opacity: importing ? 0.75 : 1,
          }}
        >
          <UploadIcon />
          {importing ? "Importing…" : "Import"}
        </div>
      </div>
    </aside>
  );
}
