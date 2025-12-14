import { useEffect, useRef, useState } from "react";
import LossOverlay from "./LossOverlay";
import EndRoundOverlay from "./EndRoundOverlay";
import RevealGrid from "./RevealGrid";
import {
  playCling,
  playMultiplierTone,
  playLoseSound,
  playWinSound
} from "./gameSounds";


const API = "http://localhost:8000";

  export default function App() {
    const [balance, setBalance] = useState(10);
    const [gameId, setGameId] = useState(null);
    const [grid, setGrid] = useState(Array(25).fill("hidden"));
    const [multiplier, setMultiplier] = useState(1);

    const [bet, setBet] = useState(1);
    const [mines, setMines] = useState(3);

    const [lost, setLost] = useState(false);

    const multiplierRef = useRef(null);
    const prevMultiplier = useRef(multiplier);

    const [roundEnded, setRoundEnded] = useState(false);
    const [roundWin, setRoundWin] = useState(false);
    const [roundAmount, setRoundAmount] = useState("0.00");

    const [picks, setPicks] = useState(0);

    const [revealing, setRevealing] = useState(false);
    const onLossSequenceDone = () => {
      setLost(false);      // 🔴 THIS IS THE MISSING LINE
    };


    const [lossStats, setLossStats] = useState({
      cleared: 0,
      nextMultiplier: 0,
      nextAmount: "0.00"
    });


  const onLossMessageDone = () => {
    setRevealing(true);
  };


  // flash animation when multiplier increases
  useEffect(() => {
    if (multiplier > prevMultiplier.current) {
      multiplierRef.current.classList.remove("flash");
      void multiplierRef.current.offsetWidth; // reflow
      multiplierRef.current.classList.add("flash");
      playMultiplierTone(multiplier);
    }
    prevMultiplier.current = multiplier;
  }, [multiplier]);

  const revealGrid = async (gid) => {
    const res = await fetch(`${API}/reveal?game_id=${gid}`);
    const data = await res.json();
    setGrid(data.grid);
    };

  const replay = () => {
    setRoundEnded(false);
    startGame();
  };



  const startGame = async () => {
    setRevealing(false);
    setPicks(0);
    const res = await fetch(`${API}/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bet: Number(bet),
        mines: Number(mines)
      })
    });

    const data = await res.json();
    setBalance(data.balance);
    setGameId(data.game_id);
    setGrid(Array(25).fill("hidden"));
    setMultiplier(1);
    setLost(false); // ✅ ADD THIS
    setRoundEnded(false);
  };


  const clickTile = async (i) => {
    if (!gameId || grid[i] !== "hidden") return;

    const res = await fetch(`${API}/click`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game_id: gameId, index: i })
    });

    const data = await res.json();
    const newGrid = [...grid];
    newGrid[i] = data.result;
    setGrid(newGrid);

    if (data.multiplier) {
      setMultiplier(data.multiplier);
      setPicks((p) => p + 1);
    }
    if (data.game_over) {
      playLoseSound();

      const cleared = picks;
      const hypotheticalNextMultiplier = (
        multiplier * ((25 - mines - cleared) / (25 - cleared))
      ).toFixed(2);

      const hypotheticalAmount = (bet * hypotheticalNextMultiplier).toFixed(2);

      setLossStats({
        cleared,
        nextMultiplier: hypotheticalNextMultiplier,
        nextAmount: hypotheticalAmount
      });

      setLost(true);
      setMultiplier(0);

      await revealGrid(gameId); // map shown AFTER message

      setGameId(null);
    }
  };

  const cashOut = async () => {
    playWinSound(multiplier);

    const winAmount = (bet * multiplier).toFixed(2);

    const res = await fetch(`${API}/cashout?game_id=${gameId}`, {
      method: "POST"
    });

    const data = await res.json();
    setBalance(data.balance);

    await revealGrid(gameId);

    setRoundWin(true);
    setRoundAmount(winAmount);
    setRoundEnded(true);

    setGameId(null);
  };


  const potentialProfit = (bet * multiplier).toFixed(2);

  return (
    <div style={styles.page}>
      {/* LEFT PANEL */}
      <div style={styles.sidebar}>
        <h2>Balance</h2>
        <div style={styles.balance}>{balance}</div>

        {!gameId && (
          <>
            <label style={styles.label}>
              Bet
              <input
                type="number"
                min="1"
                max={balance}
                value={bet}
                onChange={(e) => setBet(e.target.value)}
                style={styles.input}
              />
            </label>

            <label style={styles.label}>
              Mines
              <input
                type="number"
                min="1"
                max="24"
                value={mines}
                onChange={(e) => setMines(e.target.value)}
                style={styles.input}
              />
            </label>

            <button
              style={styles.primaryButton}
              onClick={startGame}
              disabled={bet < 1 || bet > balance || mines < 1 || mines > 24}
            >
              Start Game
            </button>
          </>
        )}

      {gameId && (
        <button
          style={styles.cashoutButton}
          onClick={cashOut}
          disabled={picks < 1}
        >
          Cash Out
        </button>
      )}

      </div>

      {/* GAME AREA */}
      <div style={styles.gameArea}>
        {/* MULTIPLIER DISPLAY */}
        <div style={styles.multiplierBox}>
          <div ref={multiplierRef} className="multiplier">
            {multiplier}x
          </div>
          <div style={styles.profit}>
            Potential payout: {potentialProfit}
          </div>
        </div>

        {/* GRID */}
       <div style={{ position: "relative" }}>
        <LossOverlay
          show={lost}
          clearedTiles={lossStats.cleared}
          nextMultiplier={lossStats.nextMultiplier}
          nextAmount={lossStats.nextAmount}
          onReplay={replay}
          onMessageDone={() => {
            setRevealing(true);
            onLossSequenceDone();
          }}
        />


          <EndRoundOverlay
            show={roundEnded}
            win={roundWin}
            amount={roundAmount}
            onReplay={replay}
          />

          {revealing ? (
            <RevealGrid grid={grid} />
          ) : (
            <div style={styles.grid}>
              {grid.map((v, i) => (
                <button
                  key={i}
                  onClick={() => clickTile(i)}
                  disabled={!gameId}
                  className="tile"
                  style={{
                    ...styles.tile,
                    background:
                      v === "hidden"
                        ? "#2f2f2f"
                        : v === "safe"
                        ? "#4caf50"
                        : "#f44336"
                  }}
                >
                  {v === "mine" ? "💣" : ""}
                </button>
              ))}
            </div>
          )}

        </div>
      </div>
      {/* CSS */}
      <style>{`
        .tile:hover {
          transform: scale(1.08);
          box-shadow: 0 0 15px rgba(255,255,255,0.4);
          animation: pulse 0.8s infinite alternate;
        }

        @keyframes pulse {
          from { box-shadow: 0 0 8px rgba(255,255,255,0.2); }
          to { box-shadow: 0 0 18px rgba(255,255,255,0.6); }
        }

        .multiplier {
          font-size: 48px;
          font-weight: bold;
          transition: transform 0.2s ease;
        }

        .flash {
          animation: flash 0.4s ease;
        }

        @keyframes flash {
          0%   { transform: scale(1);   color: white; }
          50%  { transform: scale(1.3); color: #4caf50; }
          100% { transform: scale(1);   color: white; }
        }
      `}</style>
    </div>
  );
}

const styles = {
  page: {
    display: "flex",
    height: "100vh",
    background: "#121212",
    color: "white",
    fontFamily: "sans-serif"
  },

  sidebar: {
    width: 260,
    padding: 20,
    background: "#1e1e1e",
    display: "flex",
    flexDirection: "column",
    gap: 15
  },

  balance: {
    fontSize: 24,
    fontWeight: "bold"
  },

  label: {
    display: "flex",
    flexDirection: "column",
    fontSize: 14
  },

  input: {
    marginTop: 4,
    padding: 6,
    fontSize: 16,
    background: "#2a2a2a",
    color: "white",
    border: "1px solid #444"
  },

  primaryButton: {
    marginTop: 10,
    padding: 10,
    fontSize: 16,
    background: "#4caf50",
    border: "none",
    cursor: "pointer"
  },

  cashoutButton: {
    padding: 12,
    fontSize: 16,
    background: "#ff9800",
    border: "none",
    cursor: "pointer"
  },

  gameArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 20
  },

  multiplierBox: {
    textAlign: "center"
  },

  profit: {
    marginTop: 6,
    fontSize: 16,
    opacity: 0.8
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 90px)",
    gap: 14
  },

  tile: {
    width: 90,
    height: 90,
    borderRadius: 10,
    border: "none",
    fontSize: 24,
    color: "white",
    cursor: "pointer",
    transition: "transform 0.15s ease, box-shadow 0.15s ease"
  }
};
