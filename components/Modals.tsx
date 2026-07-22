"use client";

import { useState } from "react";
import type { CopyChoice } from "@/lib/types";
import {
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  FolderIcon,
  LinesIcon,
  PersonIcon,
  ToastCheckIcon,
  TrashIcon,
} from "./icons";

const scrim = (z: number, alpha: number): React.CSSProperties => ({
  position: "fixed",
  inset: 0,
  zIndex: z,
  background: `rgba(4,5,8,${alpha})`,
  backdropFilter: "blur(9px)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 34,
  animation: "naiPop .18s ease both",
});

const ghostBtn: React.CSSProperties = {
  flex: 1,
  textAlign: "center",
  padding: 11,
  borderRadius: 11,
  fontSize: 12.5,
  fontWeight: 600,
  color: "#c6ccd8",
  background: "rgba(255,255,255,.06)",
  border: "1px solid rgba(255,255,255,.09)",
  cursor: "pointer",
};

const dangerBtn: React.CSSProperties = {
  flex: 1,
  textAlign: "center",
  padding: 11,
  borderRadius: 11,
  fontSize: 12.5,
  fontWeight: 700,
  color: "#fff",
  background: "#e5484d",
  cursor: "pointer",
};

const titleStyle: React.CSSProperties = {
  fontFamily: "var(--font-space-grotesk), sans-serif",
  fontWeight: 700,
  letterSpacing: "-.01em",
};

/* --------------------------------------------------------------------- */

export function FolderConfirmModal({
  onCancel,
  onChoose,
}: {
  onCancel: () => void;
  onChoose: () => void;
}) {
  return (
    <div onClick={onCancel} style={scrim(55, 0.78)}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 400,
          background: "#151a24",
          border: "1px solid rgba(255,255,255,.1)",
          borderRadius: 18,
          padding: 26,
          boxShadow: "0 40px 110px rgba(0,0,0,.65)",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 13,
            background: "rgba(55,220,200,.13)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <FolderIcon size={24} style={{ color: "#37dcc8" }} />
        </div>
        <div style={{ ...titleStyle, fontSize: 18, marginBottom: 8 }}>
          Import an entire folder?
        </div>
        <div
          style={{
            fontSize: 13,
            lineHeight: 1.6,
            color: "#8b93a3",
            marginBottom: 22,
            textWrap: "pretty",
          }}
        >
          Every image inside the folder you pick will be added to your archive and
          sorted by date. Your browser will then ask you to confirm the upload —
          that&apos;s expected.
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div onClick={onCancel} className="nai-ghost" style={ghostBtn}>
            Cancel
          </div>
          <div
            onClick={onChoose}
            className="nai-hover-bright"
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: 11,
              borderRadius: 11,
              fontSize: 12.5,
              fontWeight: 700,
              color: "#0a2925",
              background: "linear-gradient(140deg,#37dcc8,#2fbcb0)",
              cursor: "pointer",
            }}
          >
            <FolderIcon size={15} />
            Choose folder
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- */

export function TagEditModal({
  initial,
  hasTags,
  onCancel,
  onSave,
}: {
  initial: string;
  hasTags: boolean;
  onCancel: () => void;
  onSave: (value: string) => void;
}) {
  const [draft, setDraft] = useState(initial);

  return (
    <div onClick={onCancel} style={{ ...scrim(58, 0.8) }}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#12151d",
          border: "1px solid rgba(255,255,255,.1)",
          borderRadius: 18,
          overflow: "hidden",
          boxShadow: "0 40px 110px rgba(0,0,0,.65)",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 14,
            alignItems: "center",
            padding: "20px 22px",
            borderBottom: "1px solid rgba(255,255,255,.06)",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ ...titleStyle, fontSize: 16 }}>
              {hasTags ? "Edit tags" : "Add tags"}
            </div>
            <div
              style={{ fontSize: 11.5, color: "#8b93a3", fontWeight: 500, marginTop: 3 }}
            >
              Character names &amp; tags for reference
            </div>
          </div>
        </div>

        <div style={{ padding: "20px 22px" }}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSave(draft);
              if (e.key === "Escape") onCancel();
            }}
            placeholder="e.g. Chiyo Tsutamura, Aria"
            autoFocus
            style={{
              width: "100%",
              padding: "11px 13px",
              borderRadius: 11,
              border: "1px solid rgba(55,220,200,.45)",
              background: "#0e1118",
              color: "#e7eaf0",
              fontFamily: "var(--font-manrope), sans-serif",
              fontSize: 13,
              outline: "none",
            }}
          />
          <div style={{ fontSize: 11, color: "#5a6273", marginTop: 9, fontWeight: 500 }}>
            Separate multiple names with commas. These become searchable and show on
            the image.
          </div>
        </div>

        <div style={{ padding: "0 22px 20px", display: "flex", gap: 10 }}>
          <div
            onClick={onCancel}
            className="nai-ghost"
            style={{ ...ghostBtn, flex: "none", padding: "11px 18px" }}
          >
            Cancel
          </div>
          <div style={{ flex: 1 }} />
          <div
            onClick={() => onSave(draft)}
            className="nai-hover-bright"
            style={{
              padding: "11px 24px",
              borderRadius: 11,
              fontSize: 12.5,
              fontWeight: 700,
              color: "#0a2925",
              background: "linear-gradient(140deg,#37dcc8,#2fbcb0)",
              cursor: "pointer",
            }}
          >
            Save tags
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- */

export function CopyChooserModal({
  onClose,
  onPick,
}: {
  onClose: () => void;
  onPick: (choice: CopyChoice) => void;
}) {
  const row = (
    icon: React.ReactNode,
    tint: string,
    title: string,
    desc: string,
    choice: CopyChoice,
  ) => (
    <div
      onClick={() => onPick(choice)}
      className="nai-hover-list"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: 12,
        borderRadius: 11,
        cursor: "pointer",
        color: "#e7eaf0",
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          flex: "none",
          borderRadius: 9,
          background: tint,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: tint === "rgba(255,255,255,.06)" ? "#c6ccd8" : "#37dcc8",
        }}
      >
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 11, color: "#6b7385", fontWeight: 500 }}>{desc}</div>
      </div>
    </div>
  );

  return (
    <div onClick={onClose} style={{ ...scrim(59, 0.8), padding: 24 }}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 380,
          background: "#12151d",
          border: "1px solid rgba(255,255,255,.1)",
          borderRadius: 18,
          overflow: "hidden",
          boxShadow: "0 40px 110px rgba(0,0,0,.65)",
        }}
      >
        <div style={{ padding: "20px 22px 14px" }}>
          <div style={{ ...titleStyle, fontSize: 17 }}>Copy which prompt?</div>
          <div
            style={{ fontSize: 12.5, color: "#8b93a3", marginTop: 4, fontWeight: 500 }}
          >
            This generation has separate character prompts.
          </div>
        </div>
        <div
          style={{ padding: "0 12px 14px", display: "flex", flexDirection: "column", gap: 4 }}
        >
          {row(
            <LinesIcon />,
            "rgba(55,220,200,.13)",
            "Main prompt",
            "The base scene caption",
            "main",
          )}
          {row(
            <PersonIcon size={16} />,
            "rgba(55,220,200,.13)",
            "Character prompt",
            "Per-character captions",
            "char",
          )}
          {row(
            <CopyIcon size={16} />,
            "rgba(255,255,255,.06)",
            "Everything",
            "Main + all character prompts",
            "all",
          )}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- */

export function BulkDeleteModal({
  count,
  onCancel,
  onConfirm,
}: {
  count: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div onClick={onCancel} style={scrim(57, 0.78)}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 360,
          background: "#151a24",
          border: "1px solid rgba(255,255,255,.1)",
          borderRadius: 18,
          padding: 24,
          boxShadow: "0 40px 110px rgba(0,0,0,.65)",
        }}
      >
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 12,
            background: "rgba(255,90,90,.13)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 15,
          }}
        >
          <TrashIcon size={23} stroke="#ff7a7a" />
        </div>
        <div style={{ ...titleStyle, fontSize: 17, marginBottom: 7 }}>
          Delete {count} generation{count === 1 ? "" : "s"}?
        </div>
        <div
          style={{ fontSize: 12.5, lineHeight: 1.55, color: "#8b93a3", marginBottom: 20 }}
        >
          They&apos;ll be removed from your archive. This can&apos;t be undone.
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div onClick={onCancel} className="nai-ghost" style={ghostBtn}>
            Cancel
          </div>
          <div onClick={onConfirm} className="nai-danger-solid" style={dangerBtn}>
            Delete
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- */

export function ActionBar({
  count,
  allChosen,
  left,
  canDelete,
  onSelectAll,
  onDownload,
  onDelete,
  onDone,
}: {
  count: number;
  allChosen: boolean;
  left: string;
  canDelete: boolean;
  onSelectAll: () => void;
  onDownload: () => void;
  onDelete: () => void;
  onDone: () => void;
}) {
  const active = count > 0;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left,
        transform: "translateX(-50%)",
        zIndex: 52,
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "9px 10px 9px 18px",
        background: "#151a24",
        border: "1px solid rgba(255,255,255,.12)",
        borderRadius: 16,
        boxShadow: "0 20px 60px rgba(0,0,0,.6)",
        animation: "naiToast .25s ease both",
        maxWidth: "calc(100vw - 24px)",
        flexWrap: "wrap",
        justifyContent: "center",
      }}
    >
      <span
        style={{
          fontSize: 13,
          fontWeight: 700,
          fontFamily: "var(--font-space-grotesk), sans-serif",
          color: "#e7eaf0",
          whiteSpace: "nowrap",
        }}
      >
        {count} selected
      </span>

      <div
        onClick={onSelectAll}
        className="nai-hover-menu"
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: "#c6ccd8",
          padding: "8px 12px",
          borderRadius: 9,
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
      >
        {allChosen ? "Clear all" : "Select all"}
      </div>

      <div
        style={{ width: 1, height: 22, background: "rgba(255,255,255,.1)", margin: "0 3px" }}
      />

      <div
        onClick={active ? onDownload : undefined}
        className={active ? "nai-hover-bright" : undefined}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          fontSize: 12.5,
          fontWeight: 700,
          color: active ? "#0a2925" : "#5a6273",
          background: active ? "linear-gradient(140deg,#37dcc8,#2fbcb0)" : "rgba(255,255,255,.05)",
          padding: "9px 15px",
          borderRadius: 10,
          cursor: active ? "pointer" : "default",
        }}
      >
        <DownloadIcon />
        Download
      </div>

      {/* Bulk delete only applies to rows the member owns. */}
      {canDelete && (
        <div
          onClick={active ? onDelete : undefined}
          className={active ? "nai-hover-bright-1" : undefined}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            fontSize: 12.5,
            fontWeight: 700,
            color: active ? "#ff7a7a" : "#5a6273",
            background: active ? "rgba(255,90,90,.1)" : "rgba(255,255,255,.03)",
            border: `1px solid ${active ? "rgba(255,90,90,.22)" : "rgba(255,255,255,.08)"}`,
            padding: "9px 15px",
            borderRadius: 10,
            cursor: active ? "pointer" : "default",
          }}
        >
          <TrashIcon size={15} />
          Delete
        </div>
      )}

      <div
        onClick={onDone}
        title="Done"
        className="nai-icon-btn"
        style={{
          width: 34,
          height: 34,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 10,
          background: "rgba(255,255,255,.05)",
          cursor: "pointer",
          color: "#c6ccd8",
          marginLeft: 3,
        }}
      >
        <CloseIcon />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- */

export function Toast({ message }: { message: string }) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: 30,
        left: "50%",
        zIndex: 60,
        transform: "translateX(-50%)",
        background: "#151a24",
        border: "1px solid rgba(55,220,200,.3)",
        color: "#e7eaf0",
        padding: "11px 20px",
        borderRadius: 12,
        fontSize: 13,
        fontWeight: 600,
        boxShadow: "0 14px 40px rgba(0,0,0,.5)",
        animation: "naiToast .25s ease both",
        display: "flex",
        alignItems: "center",
        gap: 9,
      }}
    >
      <ToastCheckIcon />
      {message}
    </div>
  );
}
