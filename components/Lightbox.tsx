"use client";

import type { Generation, Member } from "@/lib/types";
import { cleanModel } from "@/lib/nai/png-meta";
import OwnerChip from "./OwnerChip";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  CopyIcon,
  PencilIcon,
  PersonIcon,
  PlusIcon,
  StarIcon,
  TrashIcon,
} from "./icons";

const ACCENT = "#37dcc8";

const cardStyle: React.CSSProperties = {
  background: "#101520",
  border: "1px solid rgba(255,255,255,.06)",
  borderRadius: 10,
  padding: "10px 12px",
};

const labelStyle: React.CSSProperties = {
  fontSize: 10.5,
  letterSpacing: ".11em",
  fontWeight: 700,
  color: "#4f5666",
};

function Param({
  label,
  value,
  onClick,
  mono,
}: {
  label: string;
  value: string;
  onClick?: () => void;
  mono?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      className={onClick ? "nai-seed" : undefined}
      style={{ ...cardStyle, cursor: onClick ? "pointer" : undefined }}
    >
      <div style={{ fontSize: 10.5, color: "#5a6273", fontWeight: 600, marginBottom: 3 }}>
        {label}
      </div>
      <div
        style={{
          fontSize: 12.5,
          color: "#e7eaf0",
          fontWeight: 600,
          fontFamily: mono ? "var(--font-space-grotesk), sans-serif" : undefined,
        }}
      >
        {value}
      </div>
    </div>
  );
}

type Props = {
  gen: Generation;
  index: number;
  total: number;
  isMobile: boolean;
  isOwner: boolean;
  owner: Member | undefined;
  confirming: boolean;
  onViewOwnerArchive: () => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleFav: () => void;
  onCopyPrompt: () => void;
  onCopySeed: () => void;
  onStartEditTags: () => void;
  onRequestDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
};

export default function Lightbox({
  gen,
  index,
  total,
  isMobile,
  isOwner,
  owner,
  confirming,
  onViewOwnerArchive,
  onClose,
  onPrev,
  onNext,
  onToggleFav,
  onCopyPrompt,
  onCopySeed,
  onStartEditTags,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: Props) {
  const innerStyle: React.CSSProperties = isMobile
    ? {
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        maxHeight: "100%",
        background: "#0d1017",
        borderRadius: 0,
        overflow: "hidden",
      }
    : {
        display: "flex",
        maxWidth: 1180,
        width: "100%",
        maxHeight: "100%",
        background: "#0d1017",
        border: "1px solid rgba(255,255,255,.08)",
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: "0 40px 120px rgba(0,0,0,.7)",
      };

  const imgWrapStyle: React.CSSProperties = isMobile
    ? {
        flex: "none",
        height: "44vh",
        background: "#060709",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }
    : {
        flex: 1,
        minWidth: 0,
        background: "#060709",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      };

  const panelStyle: React.CSSProperties = isMobile
    ? {
        width: "100%",
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
        background: "#0d1017",
        position: "relative",
      }
    : {
        width: 370,
        flex: "none",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
        background: "#0d1017",
        position: "relative",
      };

  const navBtn: React.CSSProperties = {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    width: 42,
    height: 42,
    borderRadius: "50%",
    background: "rgba(12,14,20,.7)",
    backdropFilter: "blur(6px)",
    border: "1px solid rgba(255,255,255,.12)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: "#e7eaf0",
  };

  const res = gen.width && gen.height ? `${gen.width}×${gen.height}` : "—";

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        background: "rgba(4,5,8,.86)",
        backdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: isMobile ? 0 : 34,
        animation: "naiPop .22s ease both",
      }}
    >
      <div onClick={(e) => e.stopPropagation()} style={innerStyle}>
        <div style={imgWrapStyle}>
          {gen.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={gen.url}
              alt={gen.prompt}
              style={{
                maxWidth: "100%",
                maxHeight: isMobile ? "44vh" : "86vh",
                display: "block",
                objectFit: "contain",
              }}
            />
          )}

          <div onClick={onPrev} className="nai-nav-btn" style={{ ...navBtn, left: 14 }}>
            <ArrowLeftIcon />
          </div>
          <div onClick={onNext} className="nai-nav-btn" style={{ ...navBtn, right: 14 }}>
            <ArrowRightIcon />
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 14,
              left: "50%",
              transform: "translateX(-50%)",
              fontSize: 11.5,
              color: "#c6ccd8",
              background: "rgba(12,14,20,.7)",
              backdropFilter: "blur(6px)",
              padding: "5px 12px",
              borderRadius: 20,
              border: "1px solid rgba(255,255,255,.1)",
              fontWeight: 600,
            }}
          >
            {index + 1} / {total}
          </div>
        </div>

        <div className="nai-scroll" style={panelStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 20px 14px",
              borderBottom: "1px solid rgba(255,255,255,.06)",
            }}
          >
            <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 5 }}>
              <OwnerChip
                owner={owner}
                isYou={isOwner}
                onClick={isOwner ? undefined : onViewOwnerArchive}
              />
              <div style={{ fontSize: 12.5, color: "#8b93a3", fontWeight: 600 }}>
                {gen.dateLabel} · {gen.timeLabel}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flex: "none" }}>
              {isOwner && (
                <div
                  onClick={onToggleFav}
                  title="Favorite"
                  className="nai-icon-btn"
                  style={{
                    width: 32,
                    height: 32,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 9,
                    background: "rgba(255,255,255,.05)",
                    cursor: "pointer",
                    color: gen.favorite ? "#fbbf24" : "#c6ccd8",
                  }}
                >
                  <StarIcon size={16} fill={gen.favorite ? "#fbbf24" : "none"} />
                </div>
              )}
              <div
                onClick={onClose}
                title="Close"
                className="nai-icon-btn"
                style={{
                  width: 32,
                  height: 32,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 9,
                  background: "rgba(255,255,255,.05)",
                  cursor: "pointer",
                  color: "#c6ccd8",
                }}
              >
                <CloseIcon />
              </div>
            </div>
          </div>

          <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <div style={{ ...labelStyle, marginBottom: 8 }}>PROMPT</div>
              <div
                style={{
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: "#d3d8e2",
                  background: "#101520",
                  border: "1px solid rgba(255,255,255,.06)",
                  borderRadius: 11,
                  padding: "12px 13px",
                  textWrap: "pretty",
                }}
              >
                {gen.prompt}
              </div>
            </div>

            {gen.charPrompts.length > 0 && (
              <div>
                <div style={{ ...labelStyle, marginBottom: 9 }}>CHARACTER PROMPTS</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {gen.charPrompts.map((cp, i) => (
                    <div
                      key={i}
                      style={{
                        background: "#101520",
                        border: "1px solid rgba(255,255,255,.06)",
                        borderRadius: 11,
                        padding: "11px 13px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 7,
                          marginBottom: 6,
                        }}
                      >
                        <PersonIcon size={13} style={{ color: ACCENT }} />
                        <span style={{ fontSize: 11, fontWeight: 700, color: ACCENT }}>
                          Character {i + 1}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: 12.5,
                          lineHeight: 1.55,
                          color: "#d3d8e2",
                          textWrap: "pretty",
                        }}
                      >
                        {cp}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div style={{ ...labelStyle, marginBottom: 9 }}>PARAMETERS</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
                <Param label="Model" value={cleanModel(gen.model) || "—"} />
                <Param
                  label="Seed · tap to copy"
                  value={gen.seed != null ? String(gen.seed) : "—"}
                  onClick={onCopySeed}
                  mono
                />
                <Param label="Sampler" value={gen.sampler || "—"} />
                <Param label="Resolution" value={res} />
                <Param label="Steps" value={gen.steps != null ? String(gen.steps) : "—"} />
                <Param
                  label="Guidance"
                  value={gen.guidance != null ? String(gen.guidance) : "—"}
                />
              </div>
            </div>

            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 9,
                }}
              >
                <div style={labelStyle}>CHARACTER / TAGS</div>
                {gen.tags.length > 0 && isOwner && (
                  <div
                    onClick={onStartEditTags}
                    className="nai-edit-link"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 11,
                      fontWeight: 600,
                      color: ACCENT,
                      cursor: "pointer",
                    }}
                  >
                    <PencilIcon />
                    Edit
                  </div>
                )}
              </div>

              {gen.tags.length > 0 ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                  {gen.tags.map((t) => (
                    <span
                      key={t}
                      style={{
                        fontSize: 11.5,
                        fontWeight: 600,
                        color: "#c6ccd8",
                        background: "rgba(55,220,200,.1)",
                        border: "1px solid rgba(55,220,200,.22)",
                        padding: "4px 11px",
                        borderRadius: 20,
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              ) : isOwner ? (
                <div
                  onClick={onStartEditTags}
                  className="nai-dashed"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 13px",
                    borderRadius: 11,
                    border: "1px dashed rgba(255,255,255,.15)",
                    background: "rgba(255,255,255,.02)",
                    color: "#8b93a3",
                    cursor: "pointer",
                    fontSize: 12.5,
                    fontWeight: 600,
                  }}
                >
                  <PlusIcon />
                  Add character name / tags
                </div>
              ) : (
                <div style={{ fontSize: 12.5, color: "#5a6273" }}>No tags</div>
              )}
            </div>
          </div>

          <div
            style={{
              marginTop: "auto",
              padding: "16px 20px",
              borderTop: "1px solid rgba(255,255,255,.06)",
              display: "flex",
              gap: 10,
            }}
          >
            <div
              onClick={onCopyPrompt}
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
              <CopyIcon size={15} />
              Copy prompt
            </div>

            {isOwner && (
              <div
                onClick={onRequestDelete}
                title="Delete"
                className="nai-danger-btn"
                style={{
                  width: 44,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 11,
                  background: "rgba(255,90,90,.1)",
                  border: "1px solid rgba(255,90,90,.22)",
                  color: "#ff7a7a",
                  cursor: "pointer",
                }}
              >
                <TrashIcon />
              </div>
            )}
          </div>

          {confirming && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(6,7,10,.72)",
                backdropFilter: "blur(4px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 26,
                animation: "naiPop .16s ease both",
              }}
            >
              <div
                style={{
                  width: "100%",
                  maxWidth: 320,
                  background: "#151a24",
                  border: "1px solid rgba(255,255,255,.1)",
                  borderRadius: 16,
                  padding: 22,
                  boxShadow: "0 24px 70px rgba(0,0,0,.6)",
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: "rgba(255,90,90,.13)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 14,
                  }}
                >
                  <TrashIcon size={22} stroke="#ff7a7a" />
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-space-grotesk), sans-serif",
                    fontSize: 16,
                    fontWeight: 700,
                    marginBottom: 6,
                  }}
                >
                  Delete this generation?
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    lineHeight: 1.55,
                    color: "#8b93a3",
                    marginBottom: 18,
                  }}
                >
                  It will be removed from your archive. This can&apos;t be undone.
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <div
                    onClick={onCancelDelete}
                    className="nai-ghost"
                    style={{
                      flex: 1,
                      textAlign: "center",
                      padding: 10,
                      borderRadius: 10,
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: "#c6ccd8",
                      background: "rgba(255,255,255,.06)",
                      border: "1px solid rgba(255,255,255,.09)",
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </div>
                  <div
                    onClick={onConfirmDelete}
                    className="nai-danger-solid"
                    style={{
                      flex: 1,
                      textAlign: "center",
                      padding: 10,
                      borderRadius: 10,
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: "#fff",
                      background: "#e5484d",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
