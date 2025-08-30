import React, { useState } from 'react';
import TextEditor from './components/TextEditor';
import TonePicker from './components/TonePicker';
import UndoRedoControls from './components/UndoRedoControls';
import useHistory from './hooks/useHistory';

function App() {
  const { current, update, undo, redo, reset, canUndo, canRedo } = useHistory('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleToneSelect = async (label) => {
    setLoading(true);
    setError('');
    try {
      const [formality, directness] = label.split(' & ');
      const response = await fetch('http://localhost:3001/api/tone-change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: current,
          tone: { formality, directness }
        })
      });
      const data = await response.json();
      update(data.newText);
    } catch (err) {
      setError('Tone transformation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f4f8] to-[#e6f7ff] backdrop-blur-md text-gray-800 font-sans">
      <div className="max-w-6xl mx-auto p-10 space-y-10">
        <header className="text-center space-y-2">
          <h1 className="text-5xl font-bold text-blue-700">Tone Picker Text Tool</h1>
          <p className="text-lg text-gray-600">
            Refine your writing with precision. Choose a tone and watch your words transform instantly.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          {/* Left: Text Editor */}
          <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
            <textarea
              className="w-full h-72 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
              value={current}
              onChange={(e) => update(e.target.value)}
              placeholder="Type or paste your text here..."
            />
          </div>

          {/* Right: Tone Picker + Controls */}
          <div className="bg-white rounded-xl shadow-lg p-6 space-y-6">
            <TonePicker onToneSelect={handleToneSelect} />

            <div className="flex gap-4 justify-center">
              <button
                className="px-4 py-2 bg-blue-800 text-white rounded-lg shadow hover:bg-blue-900 hover:scale-105 transition-transform"
                onClick={undo}
                disabled={!canUndo}
              >
                Undo
              </button>
              <button
                className="px-4 py-2 bg-blue-800 text-white rounded-lg shadow hover:bg-blue-900 hover:scale-105 transition-transform"
                onClick={redo}
                disabled={!canRedo}
              >
                Redo
              </button>
              <button
                className="px-4 py-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700 hover:scale-105 transition-transform"
                onClick={reset}
              >
                Reset
              </button>
            </div>

            {loading && (
              <p className="text-blue-600 text-center animate-pulse font-medium">
                Transforming tone...
              </p>
            )}
            {error && (
              <p className="text-red-500 text-center font-medium">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;