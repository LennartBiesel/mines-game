export default function LossOverlay({ show }) {
  if (!show) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.content}>
        <div className="loss-flash" style={styles.multiplier}>0x</div>
        <div className="loss-flash" style={styles.text}>You lost</div>
        <div className="loss-flash" style={styles.payout}>0.00</div>
      </div>

      <style>{`
        .loss-flash {
          animation: lossFlash 0.6s ease;
        }

        @keyframes lossFlash {
          0%   { transform: scale(1); opacity: 1; }
          50%  { transform: scale(1.4); opacity: 0.8; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

const styles = {
  overlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(0,0,0,0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10
  },

  content: {
    textAlign: "center",
    color: "#f44336"
  },

  multiplier: {
    fontSize: 56,
    fontWeight: "bold"
  },

  payout: {
    marginTop: 10,
    fontSize: 28
  },

  text: {
    marginTop: 10,
    fontSize: 20
  }
};
