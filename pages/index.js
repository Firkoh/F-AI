// pages/index.js

import { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Fungsi untuk memuat font 'Jomhuria'
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Jomhuria&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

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

        // Efek mengetik dengan delay
        for (const char of decodedChunk) {
          await new Promise(resolve => setTimeout(resolve, 20)); // Jeda 20ms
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
    <div className="min-h-screen p-4" style={{ backgroundColor: '#F0E68C', fontFamily: '"Jomhuria", sans-serif' }}>
      <Head>
        <title>F-AI</title>
      </Head>
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center pt-16">
        <h1 className="text-8xl text-black font-extrabold tracking-widest" style={{ fontFamily: '"Jomhuria", sans-serif' }}>
          F-AI
        </h1>
        <div className="mt-12 p-8 rounded-[4rem] shadow-2xl w-full"
          style={{
            backgroundColor: '#BCE846',
            border: '2px solid #556B2F',
            boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)',
            backgroundImage: 'linear-gradient(to bottom, #BCE846, #9ACD32)',
            fontFamily: '"Jomhuria", sans-serif'
          }}>
          <p className="text-center text-black text-3xl mb-8">
            Masukkan pertanyaan Anda, dan lihat respons AI secara *real-time*.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Tanyakan sesuatu..."
              className="w-full px-5 py-4 text-3xl rounded-[2rem] bg-white text-black border border-gray-400 focus:ring-4 focus:ring-blue-500 focus:border-transparent transition duration-200 placeholder-gray-500"
              disabled={isLoading}
              style={{ fontFamily: '"Jomhuria", sans-serif' }}
            />
            <button
              type="submit"
              disabled={isLoading || !prompt.trim()}
              className="w-full px-6 py-4 text-4xl rounded-[2rem] text-white font-bold shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: '#556B2F',
                backgroundImage: 'linear-gradient(to bottom, #556B2F, #3D5518)',
                fontFamily: '"Jomhuria", sans-serif'
              }}
            >
              {isLoading ? 'Menulis...' : 'Tanyakan AI'}
            </button>
          </form>

          {response && (
            <div className="mt-8 p-6 bg-gray-100 border-l-4 border-gray-400 rounded-xl shadow-inner text-black" style={{ backgroundColor: '#D9D9D9', fontFamily: '"Jomhuria", sans-serif' }}>
              <h3 className="text-4xl font-bold mb-3 text-black">Jawaban:</h3>
              <p className="text-3xl leading-relaxed whitespace-pre-wrap text-black">{response}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
