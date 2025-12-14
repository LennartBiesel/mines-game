export default function EndRoundOverlay({
  show,
  win,
  amount,
  onReplay
}) {
  if (!show) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.box}>
        <div
          style={{
            ...styles.title,
            color: win ? "#4caf50" : "#f44336"
          }}
        >
          {win ? "YOU WIN" : "YOU LOST"}
        </div>

        <div style={styles.amount}>
          {win ? `+${amount}` : "0.00"}
        </div>

        <button style={styles.button} onClick={onReplay}>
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
    background: "rgba(0,0,0,0.65)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 20
  },

  box: {
    background: "#1e1e1e",
    padding: "30px 40px",
    borderRadius: 14,
    textAlign: "center",
    minWidth: 260
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10
  },

  amount: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 20
  },

  button: {
    padding: "10px 20px",
    fontSize: 16,
    background: "#2196f3",
    border: "none",
    color: "white",
    cursor: "pointer",
    borderRadius: 6
  }
};
