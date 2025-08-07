// pages/index.js

import { useState } from 'react';
import Head from 'next/head';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResponse('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      if (!res.body) {
        console.error('No response body');
        setIsLoading(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let fullResponse = '';

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        const decodedChunk = decoder.decode(value);
        fullResponse += decodedChunk;

        // Tambahkan efek "mengetik" dengan delay
        for (const char of decodedChunk) {
          await new Promise(resolve => setTimeout(resolve, 10));
          setResponse(prev => prev + char);
        }
      }

    } catch (error) {
      console.error('Error fetching stream:', error);
      setResponse('Maaf, terjadi kesalahan saat memproses permintaan.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4 font-inter">
      <Head>
        <title>AI Text-to-Text Chat</title>
      </Head>
      <div className="w-full max-w-3xl bg-gray-800 rounded-2xl shadow-2xl p-8 space-y-6">
        <h1 className="text-5xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
          AI Text-to-Text Chat
        </h1>
        <p className="text-center text-gray-400 text-lg">
          Masukkan pertanyaan Anda, dan lihat respons AI secara *real-time*.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Tanyakan sesuatu..."
            className="w-full px-5 py-3 text-lg rounded-xl bg-gray-700 text-white border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 placeholder-gray-400"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="w-full px-6 py-3 text-xl rounded-xl bg-gradient-to-r from-blue-600 to-purple-700 text-white font-bold shadow-lg hover:from-blue-700 hover:to-purple-800 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Menulis...' : 'Tanyakan AI'}
          </button>
        </form>

        {isLoading && (
          <div className="text-center text-gray-500 mt-6">
            <p>Memuat respons...</p>
          </div>
        )}

        {response && (
          <div className="mt-8 p-6 bg-gray-700 border-l-4 border-blue-500 rounded-xl shadow-inner">
            <h3 className="text-2xl font-semibold mb-3 text-white">Jawaban:</h3>
            <p className="text-lg leading-relaxed whitespace-pre-wrap text-gray-200">{response}</p>
          </div>
        )}
      </div>
    </div>
  );
}
