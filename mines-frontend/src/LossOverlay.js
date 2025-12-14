import { useEffect, useState } from "react";

export default function LossOverlay({
  show,
  clearedTiles,
  nextMultiplier,
  nextAmount,
  onReplay,
  onMessageDone
}) {
  const [phase, setPhase] = useState("idle");
  // idle → message → reveal → replay

  useEffect(() => {
    if (show) {
      setPhase("message");

      const t1 = setTimeout(() => {
        setPhase("reveal");

        // wait for fade-out to finish
        setTimeout(() => {
          onMessageDone?.();
        }, 600); // must match CSS transition
      }, 2500);


      const t2 = setTimeout(() => {
        setPhase("replay");
      }, 4200);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [show, onMessageDone]);


  if (!show) return null;

  return (
    <div style={styles.overlay}>
      {/* MESSAGE BOX */}
      <div
        style={{
          ...styles.messageBox,
          opacity: phase === "message" ? 1 : 0,
          transform:
            phase === "message" ? "scale(1)" : "scale(0.9)",
          pointerEvents: "none"
        }}
      >
        <div style={styles.title}>So close</div>

        <div style={styles.text}>
          You cleared <b>{clearedTiles}</b> tiles
        </div>

        <div style={styles.text}>
          One more would have paid <b>{nextMultiplier}x</b>
        </div>

        <div style={styles.payout}>
          Potential payout: <b>{nextAmount}</b>
        </div>
      </div>

      {/* REPLAY BUTTON */}
      <div
        style={{
          ...styles.replayWrapper,
          opacity: phase === "replay" ? 1 : 0,
          pointerEvents: phase === "replay" ? "auto" : "none"
        }}
      >
        <button style={styles.replayButton} onClick={onReplay}>
          Play Again
        </button>
      </div>
    </div>
  );
}
const styles = {
  overlay: {
    position: "absolute",
    inset: 0,
    zIndex: 30,
    pointerEvents: "none"
  },

  messageBox: {
    position: "absolute",
    inset: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(0,0,0,0.7)",
    color: "white",
    textAlign: "center",
    transition: "opacity 0.6s ease, transform 0.6s ease"
  },

  title: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#f44336",
    marginBottom: 14
  },

  text: {
    fontSize: 18,
    marginTop: 6,
    opacity: 0.9
  },

  payout: {
    marginTop: 14,
    fontSize: 22,
    fontWeight: "bold"
  },

  replayWrapper: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "opacity 0.6s ease"
  },

  replayButton: {
    padding: "16px 36px",
    fontSize: 22,
    background: "#2196f3",
    border: "none",
    color: "white",
    cursor: "pointer",
    borderRadius: 10,
    animation: "pulse 1.2s infinite"
  }
};
