from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import random
import uuid

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


balance = 10.0
games = {}

GRID_SIZE = 25
HOUSE_EDGE = 0.01


class StartGame(BaseModel):
    bet: float
    mines: int


class Click(BaseModel):
    game_id: str
    index: int


class Mines:
    def __init__(self, mines, bet):
        self.bet = bet
        self.mines = mines
        self.safe_tiles = GRID_SIZE - mines
        self.mine_positions = set(random.sample(range(GRID_SIZE), mines))
        self.revealed = set()
        self.picks = 0
        self.game_over = False

    def multiplier(self):
        if self.picks == 0:
            return 1.0
        p = 1.0
        for i in range(self.picks):
            p *= (self.safe_tiles - i) / (GRID_SIZE - i)
        return round((1 - HOUSE_EDGE) / p, 2)


@app.post("/start")
def start_game(data: StartGame):
    global balance

    if data.bet < 1 or data.bet > balance:
        raise HTTPException(400, "Invalid bet")

    if not 1 <= data.mines <= 24:
        raise HTTPException(400, "Invalid mines")

    balance -= round(data.bet,2)
    game_id = str(uuid.uuid4())
    games[game_id] = Mines(data.mines, data.bet)

    return {
        "game_id": game_id,
        "balance": balance
    }


@app.post("/click")
def click_tile(data: Click):
    game = games.get(data.game_id)
    if not game or game.game_over:
        raise HTTPException(400, "Invalid game")

    if data.index in game.revealed:
        raise HTTPException(400, "Already clicked")

    game.revealed.add(data.index)

    if data.index in game.mine_positions:
        game.game_over = True
        return {
            "result": "mine",
            "game_over": True
        }

    game.picks += 1
    return {
        "result": "safe",
        "picks": game.picks,
        "multiplier": game.multiplier()
    }


@app.post("/cashout")
def cashout(game_id: str):
    global balance

    game = games.get(game_id)
    if not game or game.game_over:
        raise HTTPException(400, "Invalid game")

    if game.picks < 1:
        raise HTTPException(400, "Cannot cash out before first pick")

    payout = round(game.bet * game.multiplier(), 2)
    balance += payout
    game.game_over = True

    return {
        "payout": payout,
        "balance": balance
    }


@app.get("/reveal")
def reveal(game_id: str):
    game = games.get(game_id)
    if not game or not game.game_over:
        raise HTTPException(400, "Game not finished")

    grid = []
    for i in range(GRID_SIZE):
        if i in game.mine_positions:
            grid.append("mine")
        elif i in game.revealed:
            grid.append("safe")
        else:
            grid.append("safe")

    return {
        "grid": grid
    }

@app.post("/reset-balance")
def reset_balance(amount: float = 10.0):
    global balance, games

    if amount <= 0:
        raise HTTPException(400, "Invalid amount")

    balance = round(float(amount), 2)
    games.clear()

    return {
        "balance": balance
    }
