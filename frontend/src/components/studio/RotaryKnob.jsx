
"use client";

import { useId, useRef, useState } from "react";

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const CENTER = 120;

function polarPoint(angle, radius) {
  const radians = (angle * Math.PI) / 180;

  // Fixed precision prevents server/client SVG hydration mismatches.
  const round = (number) => Number(number.toFixed(4));

  return {
    x: round(CENTER + radius * Math.sin(radians)),
    y: round(CENTER - radius * Math.cos(radians)),
  };
}

export default function RotaryKnob({
  label = "VOLUME",
  initial = 70,
  min = 0,
  max = 100,
  detents = 20,
  unit = "%",
  value: controlledValue,
  onChange,
}) {
  const [internalValue, setInternalValue] = useState(initial);
  const [dragging, setDragging] = useState(false);
  const dialRef = useRef(null);

  const gradientId = useId().replace(/:/g, "");

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;

  const stepCount = Math.max(1, detents);
  const safeValue = Math.max(min, Math.min(max, value));

  const index = Math.round(
    ((safeValue - min) / (max - min)) * stepCount
  );

  const currentAngle =
    MIN_ANGLE +
    (index / stepCount) * (MAX_ANGLE - MIN_ANGLE);

  const updateValue = (nextIndex) => {
    const nextValue = Math.round(
      min + (nextIndex / stepCount) * (max - min)
    );

    if (!isControlled) {
      setInternalValue(nextValue);
    }

    onChange?.(nextValue);
  };

  const handlePointerMove = (event) => {
    if (!dragging || !dialRef.current) return;

    const rect = dialRef.current.getBoundingClientRect();

    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);

    let angle = (Math.atan2(dx, -dy) * 180) / Math.PI;

    angle = Math.max(MIN_ANGLE, Math.min(MAX_ANGLE, angle));

    const progress =
      (angle - MIN_ANGLE) / (MAX_ANGLE - MIN_ANGLE);

    const nextIndex = Math.round(progress * stepCount);

    if (nextIndex !== index) {
      updateValue(nextIndex);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      updateValue(Math.min(stepCount, index + 1));
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      updateValue(Math.max(0, index - 1));
    }
  };

  const ticks = Array.from({ length: 31 }, (_, i) => {
    const angle = MIN_ANGLE + (i / 30) * 270;

    return {
      outer: polarPoint(angle, 108),
      inner: polarPoint(angle, i % 3 === 0 ? 98 : 102),
      active: angle <= currentAngle,
    };
  });

  const handlePoint = polarPoint(currentAngle, 86);
  const activeProgress = index / stepCount;

  return (
    <div className="rotary-control">
      <div
        className={`rotary-dial ${dragging ? "is-dragging" : ""}`}
        ref={dialRef}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={handleKeyDown}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={safeValue}
        tabIndex={0}
      >
        <svg
          viewBox="0 0 240 240"
          className="rotary-svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={gradientId}
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop offset="0%" stopColor="#fff1df" />
              <stop offset="48%" stopColor="#d5b99d" />
              <stop offset="100%" stopColor="#927762" />
            </linearGradient>
          </defs>

          <path
            d="M 59.2 180.8 A 86 86 0 1 1 180.8 180.8"
            className="dial-track-base"
          />

          <path
            d="M 59.2 180.8 A 86 86 0 1 1 180.8 180.8"
            className="dial-track-active"
            strokeDasharray={`${405 * activeProgress} 405`}
          />

          {ticks.map((tick, i) => (
            <line
              key={i}
              x1={tick.inner.x}
              y1={tick.inner.y}
              x2={tick.outer.x}
              y2={tick.outer.y}
              className={
                tick.active ? "dial-tick active" : "dial-tick"
              }
            />
          ))}

          <g transform={`translate(${handlePoint.x}, ${handlePoint.y})`}>
            <circle r="10" className="dial-handle-shadow" />
            <circle
              r="8"
              fill={`url(#${gradientId})`}
              className="dial-handle-body"
            />
            <circle r="3" fill="#8d7059" />
          </g>

          <circle
            cx="120"
            cy="120"
            r="67"
            className="dial-center-shadow"
          />

          <circle
            cx="120"
            cy="120"
            r="62"
            fill={`url(#${gradientId})`}
            className="dial-center"
          />

          <circle
            cx="120"
            cy="120"
            r="53"
            className="dial-center-inner"
          />

          <circle
            cx="120"
            cy="120"
            r="47"
            className="dial-center-face"
          />

          <circle
            cx="120"
            cy="120"
            r="3"
            className="dial-center-dot"
          />
        </svg>

        <div className="rotary-value">
          {safeValue}{unit}
        </div>
      </div>

      <span className="rotary-label">{label}</span>
    </div>
  );
}
