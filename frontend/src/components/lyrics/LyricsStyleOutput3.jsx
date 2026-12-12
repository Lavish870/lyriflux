
"use client";

import "./LyricsStyleOutput3.css";
import { useMemo } from "react";

const MAX_TREE_NODES = 10;
const PHRASE_GAP = 0.75;

/*
 * A phrase is treated as one constellation tree.
 * A new tree begins when:
 * - The lyric line changes.
 * - A phrase-ending punctuation mark appears.
 * - There is a significant gap between words.
 * - The current tree reaches its maximum size.
 */
function getTreeStart(lyrics, activeIndex) {
  if (activeIndex < 0 || activeIndex >= lyrics.length) {
    return -1;
  }

  let start = activeIndex;

  while (start > 0 && activeIndex - start < MAX_TREE_NODES - 1) {
    const previous = lyrics[start - 1];
    const current = lyrics[start];

    if (!previous || !current) break;

    // Respect actual lyric line boundaries when available.
    const hasLineIds =
      previous.lineId !== undefined &&
      previous.lineId !== null &&
      current.lineId !== undefined &&
      current.lineId !== null;

    if (hasLineIds && previous.lineId !== current.lineId) {
      break;
    }

    // Start a new phrase after punctuation.
    if (/[.!?;:]$/.test(String(previous.text || "").trim())) {
      break;
    }

    // Start a new phrase after a noticeable vocal gap.
    const previousEnd = Number(previous.end);
    const currentStart = Number(current.start);

    if (
      Number.isFinite(previousEnd) &&
      Number.isFinite(currentStart) &&
      currentStart - previousEnd > PHRASE_GAP
    ) {
      break;
    }

    start--;
  }

  return start;
}

/*
 * Binary branching tree layout.
 *
 * Each new word receives its own position.
 * Children branch away from their parent.
 * The central album remains unobstructed.
 */
function getTreePosition(localIndex) {
  const level = Math.floor(Math.log2(localIndex + 1));
  const firstIndexAtLevel = Math.pow(2, level) - 1;
  const slot = localIndex - firstIndexAtLevel;
  const slotsAtLevel = Math.pow(2, level);

  const horizontalSpread = 760;
  const normalizedSlot = (slot + 0.5) / slotsAtLevel;

  const x =
    500 + (normalizedSlot - 0.5) * horizontalSpread;

  const y = 82 + level * 118;

  return { x, y, level, slot };
}

/*
 * Build nodes only up to the currently active word.
 * This is the actual progressive tree growth:
 * no future nodes are pre-rendered.
 */
function buildTreeNodes(lyrics, treeStart, activeIndex) {
  if (treeStart < 0 || activeIndex < treeStart) {
    return [];
  }

  const nodes = [];

  for (let lyricIndex = treeStart; lyricIndex <= activeIndex; lyricIndex++) {
    const localIndex = lyricIndex - treeStart;
    const lyric = lyrics[lyricIndex];

    if (!lyric) continue;

    const position = getTreePosition(localIndex);

    nodes.push({
      id: lyricIndex,
      lyricIndex,
      localIndex,
      text: lyric.text || "",
      ...position,
      isActive: lyricIndex === activeIndex,
    });
  }

  return nodes;
}

/*
 * Every node connects to its tree parent.
 * Some nodes also connect to nearby branches,
 * creating an interconnected constellation.
 */
function buildTreeEdges(nodes) {
  const edges = [];

  nodes.forEach((node) => {
    if (node.localIndex === 0) return;

    const parentIndex = Math.floor((node.localIndex - 1) / 2);

    const parent = nodes.find(
      (item) => item.localIndex === parentIndex
    );

    if (parent) {
      edges.push({
        id: `parent-${parent.id}-${node.id}`,
        from: parent,
        to: node,
        active: node.isActive || parent.isActive,
      });
    }

    // Connect selected sibling branches to form geometric shapes.
    if (node.localIndex >= 3 && node.localIndex % 2 === 0) {
      const siblingIndex = node.localIndex - 1;

      const sibling = nodes.find(
        (item) => item.localIndex === siblingIndex
      );

      if (sibling) {
        edges.push({
          id: `branch-${sibling.id}-${node.id}`,
          from: sibling,
          to: node,
          active: node.isActive || sibling.isActive,
        });
      }
    }
  });

  return edges;
}

export default function LyricsStyleOutput3({
  currentTrack,
  lyrics,
  activeIndex,
  isLoadingLyrics,
  lyricsError,
}) {
  const treeStart = getTreeStart(lyrics, activeIndex);

  const nodes = useMemo(
    () => buildTreeNodes(lyrics, treeStart, activeIndex),
    [lyrics, treeStart, activeIndex]
  );

  const edges = useMemo(() => buildTreeEdges(nodes), [nodes]);

  const statusText = isLoadingLyrics
    ? "Loading lyrics..."
    : lyricsError
      ? "Lyrics unavailable"
      : lyrics.length === 0
        ? "No lyrics available"
        : "";

  return (
    <section className="output-three-stage">

      {/* ALBUM ARTWORK BACKGROUND */}
      <div
        className="output-three-background"
        style={{
          backgroundImage: `url("${currentTrack?.image || ""}")`,
        }}
      />

      <div className="output-three-shade" />
      <div className="output-three-vignette" />

      <div
        className="output-three-universe"
        key={`tree-${treeStart}`}
      >

        {/* CONSTELLATION TREE */}
        <svg
          className="output-three-network"
          viewBox="0 0 1000 700"
          preserveAspectRatio="xMidYMid meet"
          aria-label="Growing lyric constellation tree"
        >
          <defs>
            <radialGradient id="outputThreeCoreGlow">
              <stop
                offset="0%"
                stopColor="#fff1d6"
                stopOpacity=".85"
              />
              <stop
                offset="50%"
                stopColor="#ff986b"
                stopOpacity=".25"
              />
              <stop
                offset="100%"
                stopColor="#ff986b"
                stopOpacity="0"
              />
            </radialGradient>
          </defs>

          {/* CENTRAL ALBUM ATMOSPHERE */}
          <circle
            cx="500"
            cy="350"
            r="165"
            fill="url(#outputThreeCoreGlow)"
            className="output-three-core-halo"
          />

          {/* EDGES ARE DRAWN AS THEIR NODES ARRIVE */}
          <g className="output-three-connections">
            {edges.map((edge) => (
              <line
                key={edge.id}
                x1={edge.from.x}
                y1={edge.from.y}
                x2={edge.to.x}
                y2={edge.to.y}
                pathLength="1"
                className={[
                  "output-three-link",
                  edge.active ? "is-active" : "",
                ].filter(Boolean).join(" ")}
              />
            ))}
          </g>

          {/* ACTUAL LYRIC NODES */}
          <g className="output-three-nodes">
            {nodes.map((node) => (
              <g
                key={`tree-node-${node.id}`}
                className={[
                  "output-three-node",
                  node.isActive ? "is-active" : "",
                ].filter(Boolean).join(" ")}
                transform={`translate(${node.x} ${node.y})`}
              >

                {/* ACTIVE NODE CROSSHAIR */}
                {node.isActive && (
                  <g className="output-three-crosshair">
                    <circle
                      r="19"
                      className="output-three-crosshair-ring"
                    />

                    <circle
                      r="11"
                      className="output-three-crosshair-inner"
                    />

                    <path
                      d="M-27 0H-14 M14 0H27 M0 -27V-14 M0 14V27"
                      className="output-three-crosshair-lines"
                    />
                  </g>
                )}

                {/* NODE POINT */}
                <circle
                  r={node.isActive ? 7 : 3.5}
                  className="output-three-node-dot"
                />

                {/* WORD LABEL */}
                <text
                  x="0"
                  y={node.isActive ? -31 : -14}
                  textAnchor="middle"
                  className="output-three-node-label"
                >
                  {node.text}
                </text>
              </g>
            ))}
          </g>
        </svg>

        {/* CENTRAL ALBUM COVER */}
        <div className="output-three-album-orbit">
          <div className="output-three-album-ring output-three-ring-one" />

          <div className="output-three-album-ring output-three-ring-two" />

          <div className="output-three-album-glow" />

          <div className="output-three-album-cover">
            {currentTrack?.image ? (
              <img
                src={currentTrack.image}
                alt={`${currentTrack.title} album artwork`}
              />
            ) : (
              <div className="output-three-cover-fallback">
                LYRIFLUX
              </div>
            )}
          </div>
        </div>

        {/* NO SEPARATE FLOATING ACTIVE WORD */}
        {/* The active word is highlighted at its own tree node. */}

        {statusText && (
          <div className="output-three-status">
            {statusText}
          </div>
        )}

        {/* TRACK DETAILS */}
        <div className="output-three-track-info">
          <span>{currentTrack?.title}</span>
          <i>·</i>
          <span>{currentTrack?.artist}</span>
        </div>
      </div>
    </section>
  );
}
