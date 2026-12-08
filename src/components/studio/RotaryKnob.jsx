
"use client";

import { useRef, useState } from "react";

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const CENTER = 120;
const RADIUS = 86;

function polarPoint(angle, radius) {
  const radians = (angle * Math.PI) / 180;

  return {
    x: CENTER + radius * Math.sin(radians),
    y: CENTER - radius * Math.cos(radians),
  };
}

export default function RotaryKnob({
  label = "VOLUME",
  initial = 70,
  min = 0,
  max = 100,
  detents = 20,
  unit = "%",
  onChange,
}) {
  const [value, setValue] = useState(initial);
  const [dragging, setDragging] = useState(false);
  const dialRef = useRef(null);

  const stepCount = Math.max(1, detents);
  const initialIndex = Math.round(
    ((initial - min) / (max - min)) * stepCount
  );

  const [index, setIndex] = useState(initialIndex);

  const currentAngle =
    MIN_ANGLE + (index / stepCount) * (MAX_ANGLE - MIN_ANGLE);

  const handlePointerMove = (event) => {
    if (!dragging || !dialRef.current) return;

    const rect = dialRef.current.getBoundingClientRect();

    const dx =
      event.clientX - (rect.left + rect.width / 2);

    const dy =
      event.clientY - (rect.top + rect.height / 2);

    let angle =
      (Math.atan2(dx, -dy) * 180) / Math.PI;

    angle = Math.max(
      MIN_ANGLE,
      Math.min(MAX_ANGLE, angle)
    );

    const progress =
      (angle - MIN_ANGLE) / (MAX_ANGLE - MIN_ANGLE);

    const nextIndex = Math.round(progress * stepCount);

    if (nextIndex !== index) {
      const nextValue =
        min + (nextIndex / stepCount) * (max - min);

      setIndex(nextIndex);
      setValue(Math.round(nextValue));
      onChange?.(Math.round(nextValue));
    }
  };

  const handlePointerDown = (event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerUp = (event) => {
    setDragging(false);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const ticks = Array.from({ length: 31 }, (_, i) => {
    const angle =
      MIN_ANGLE + (i / 30) * (MAX_ANGLE - MIN_ANGLE);

    const outer = polarPoint(angle, 108);
    const inner = polarPoint(angle, i % 3 === 0 ? 98 : 102);

    return { outer, inner, active: angle <= currentAngle };
  });

  const handlePoint = polarPoint(currentAngle, RADIUS);
  const activeArcEnd = polarPoint(currentAngle, RADIUS);

  const activeProgress =
    (currentAngle - MIN_ANGLE) /
    (MAX_ANGLE - MIN_ANGLE);

  const activeArcLength = 405 * activeProgress;

  return (
    <div className="rotary-control">
      <div
        className={`rotary-dial ${dragging ? "is-dragging" : ""}`}
        ref={dialRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDragging(false)}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        tabIndex={0}
      >
        <svg
          viewBox="0 0 240 240"
          className="rotary-svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="knob-metal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff1df" />
              <stop offset="48%" stopColor="#d5b99d" />
              <stop offset="100%" stopColor="#927762" />
            </linearGradient>
          </defs>

          {/* Outer circular track */}
          <path
            d="M 59.2 180.8 A 86 86 0 1 1 180.8 180.8"
            className="dial-track-base"
          />

          {/* Active track */}
          <path
            d="M 59.2 180.8 A 86 86 0 1 1 180.8 180.8"
            className="dial-track-active"
            strokeDasharray={`${activeArcLength} 405`}
          />

          {/* Tick marks */}
          {ticks.map((tick, i) => (
            <line
              key={i}
              x1={tick.inner.x}
              y1={tick.inner.y}
              x2={tick.outer.x}
              y2={tick.outer.y}
              className={tick.active ? "dial-tick active" : "dial-tick"}
            />
          ))}

          {/* Floating handle */}
          <g
            transform={`translate(${handlePoint.x}, ${handlePoint.y})`}
          >
            <circle
              r="10"
              className="dial-handle-shadow"
            />

            <circle
              r="8"
              fill="url(#knob-metal)"
              className="dial-handle-body"
            />

            <circle
              r="3"
              fill="#8d7059"
            />
          </g>

          {/* Stationary center disc */}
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
          {value}{unit}
        </div>
      </div>

      <span className="rotary-label">{label}</span>
    </div>
  );
}
