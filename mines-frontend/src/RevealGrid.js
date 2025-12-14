import { useEffect, useState } from "react";

export default function RevealGrid({ grid }) {
  const [visible, setVisible] = useState(Array(25).fill(false));

  useEffect(() => {
    grid.forEach((_, i) => {
      setTimeout(() => {
        setVisible((prev) => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      }, i * 40);
    });
  }, []);

  return (
    <div style={styles.grid}>
      {grid.map((v, i) => (
        <div
          key={i}
          style={{
            ...styles.tile,
            transform: visible[i] ? "rotateY(0deg)" : "rotateY(90deg)",
            background:
              v === "safe" ? "#4caf50" : "#f44336"
          }}
        >
          {visible[i] && v === "mine" ? "💣" : ""}
        </div>
      ))}
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 90px)",
    gap: 14,
    perspective: 1000
  },

  tile: {
    width: 90,
    height: 90,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 24,
    color: "white",
    transition: "transform 0.25s ease",
    transformStyle: "preserve-3d"
  }
};
