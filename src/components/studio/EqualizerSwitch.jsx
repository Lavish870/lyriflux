
"use client";

import { useState } from "react";

export default function EqualizerSwitch({
  label = "BASS",
  defaultOn = true,
  onChange,
}) {
  const [isOn, setIsOn] = useState(defaultOn);

  const handleToggle = () => {
    const nextState = !isOn;
    setIsOn(nextState);
    onChange?.(nextState);
  };

  return (
    <button
      type="button"
      className={`equalizer-control ${isOn ? "is-on" : "is-off"}`}
      onClick={handleToggle}
      aria-label={`${label} ${isOn ? "on" : "off"}`}
      aria-pressed={isOn}
    >
      <span className="equalizer-switch">
        <span className="equalizer-switch-thumb" />
      </span>

      <span className="equalizer-label">{label}</span>

      <span className="equalizer-status">
        {isOn ? "ON" : "OFF"}
      </span>
    </button>
  );
}
