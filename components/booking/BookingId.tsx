"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";

export interface BookingIdProps {
  id: string;
}
export function BookingId({ id }: BookingIdProps) {
  const [feedback, setFeedback] = useState("");
  const codeRef = useRef<HTMLElement>(null);
  const [fontSize, setFontSize] = useState(16);
  useEffect(() => {
    const code = codeRef.current;
    if (!code || id.length <= 20) return;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;
    let active = true;
    function fit() {
      if (!active || !code || !context) return;
      const style = getComputedStyle(code);
      context.font = `${style.fontWeight} 16px ${style.fontFamily}`;
      const width = context.measureText(id).width;
      setFontSize(
        Math.min(
          16,
          (16 * Math.max(0, code.clientWidth - 2)) / Math.max(1, width),
        ),
      );
    }
    const observer = new ResizeObserver(fit);
    observer.observe(code);
    void document.fonts.ready.then(fit);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [id]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(id);
      setFeedback("Booking ID copied.");
    } catch {
      setFeedback(
        "Could not copy. Select the booking ID and copy it manually.",
      );
    }
  }
  return (
    <div className="ticket-booking-id">
      <h2>Booking ID</h2>
      <div className="ticket-id-box">
        <code
          ref={codeRef}
          className={id.length > 20 ? "ticket-id-long" : ""}
          style={id.length > 20 ? { fontSize } : undefined}
        >
          {id}
        </code>
        <IconButton label="Copy booking ID" onClick={copy}>
          <Image
            src="/assets/icons/ticket-copy.svg"
            alt=""
            width={22.0969}
            height={26.9961}
          />
        </IconButton>
      </div>
      <p className="ticket-copy-feedback" role="status">
        {feedback}
      </p>
    </div>
  );
}
