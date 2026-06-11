import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [choices, setChoices] = useState<Choice[]>([]);
  const [choicesLoading, setChoicesLoading] = useState<boolean>(true);
  const [gameResults, setGameResults] = useState<GameResult[]>([]);
  const [gameLoading, setGameLoading] = useState<boolean>(false);

  useEffect(() => {
    fetch('http://localhost:5058/choices')
      .then((response) => {
        if (!response.ok) throw new Error('Failed to fetch choices');
        return response.json();
      })
      .then((data) => {
        setChoices(data as Choice[]);
        setChoicesLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching choices:', error);
        setChoicesLoading(false);
      });
  }, []);

  const handleChoiceClick = (choice: Choice): void => {
    setGameLoading(true);
    fetch('http://localhost:5058/play', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ player: choice.id }),
    })
      .then((response) => {
        if (!response.ok) throw new Error('Failed to play game');
        return response.json();
      })
      .then((data: PlayResponse) => {
        const timestamp = Date.now();
        const latestGame: GameResult = { timestamp, ...data };

        const updatedGameResults = gameResults.length >= 10 
          ? [latestGame, ...gameResults.slice(0, -1)]
          : [latestGame, ...gameResults];
        setGameResults(updatedGameResults);
        setGameLoading(false);
      })
      .catch((error) => {
        console.error('Error playing game:', error);
        setGameLoading(false);
      });
  };

  const resetScoreboard = (): void => {
    setGameResults([]);
  };

  const choicesMap = new Map(choices.map((c) => [c.id, c.name]));

  return (
    <>
      <h1>Rock, Paper, Scissors, Lizard, Spock!</h1>
      <div>
        <h2>Make your choice:</h2>
        <ul className="choicesList">
          {choicesLoading ? (
            <li>Loading...</li>
          ) : (
            choices.map((choice) => (
              <li key={choice.id}>
                <button
                  type="button"
                  onClick={() => handleChoiceClick(choice)}
                  disabled={gameLoading}
                >
                  {choice.name}
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
      <div>
        {gameLoading ? (
          <p>Playing...</p>
        ) : (
          gameResults[0] && (
            <>
              <h2>The result is...</h2>
              <h3>{gameResults[0]?.results.toUpperCase()}!</h3>
              <p>You picked: {choicesMap.get(gameResults[0]?.player)}</p>
              <p>
                The computer picked:{' '}
                {choicesMap.get(gameResults[0]?.computer)}
              </p>
            </>
          )
        )}
      </div>
      <div>
        <h2>Scoreboard:</h2>
        {gameResults.length > 0 ? (
          <>
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Result</th>
                  <th>Player Pick</th>
                  <th>Computer Pick</th>
                </tr>
              </thead>
              <tbody>
                {gameResults.map((result) => (
                  <tr key={result?.timestamp}>
                    <td>{new Date(result?.timestamp).toLocaleString()}</td>
                    <td>{result?.results}</td>
                    <td>{result?.player}</td>
                    <td>{result?.computer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button
              type="button"
              onClick={() => {
                resetScoreboard();
              }}
            >
              Reset scoreboard
            </button>
          </>
        ) : (
          <p>Your past 10 games will appear here as you play!</p>
        )}
      </div>
    </>
  );
}

interface Choice {
  id: number;
  name: string;
}

interface GameResult {
  timestamp: number;
  results: string;
  player: number;
  computer: number;
}

interface PlayResponse {
  player: number;
  computer: number;
  results: string;
}

export default App;
