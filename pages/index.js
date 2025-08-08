// pages/index.js

import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Ref untuk scroll otomatis ke bawah
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [chatHistory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);

    const newUserMessage = { role: 'user', content: prompt };

    // Perbarui riwayat dengan pesan pengguna
    const updatedChatHistory = [...chatHistory, newUserMessage];
    setChatHistory(updatedChatHistory);
    setPrompt(''); // Kosongkan input prompt

    try {
      // Mengirimkan seluruh riwayat percakapan ke API
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatHistory: updatedChatHistory }),
      });

      if (!res.body) {
        console.error('No response body');
        setIsLoading(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      // Inisialisasi pesan AI baru dalam riwayat
      let newAssistantMessage = { role: 'assistant', content: '' };
      setChatHistory(prev => [...prev, newAssistantMessage]);

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        const decodedChunk = decoder.decode(value);

        setChatHistory(prev => {
          const lastMessage = prev[prev.length - 1];
          if (lastMessage.role === 'assistant') {
            return [
              ...prev.slice(0, -1),
              { ...lastMessage, content: lastMessage.content + decodedChunk }
            ];
          }
          return prev;
        });
      }

    } catch (error) {
      console.error('Error fetching stream:', error);
      setChatHistory(prev => [...prev, { role: 'assistant', content: 'Maaf, terjadi kesalahan.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-yellow-900 text-white flex flex-col p-4 font-inter">
      <Head>
        <title>F-AI</title>
      </Head>
      <div className="w-full max-w-3xl mx-auto flex-grow flex flex-col bg-gray-800 rounded-2xl shadow-2xl p-8">
        <h1 className="text-4xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-gray-600 mb-6">
          F-AI
        </h1>

        {/* Kontainer Riwayat Percakapan */}
        <div className="flex-grow overflow-y-auto space-y-4 mb-4 p-4 rounded-xl bg-yellow-700">
          {chatHistory.map((message, index) => (
            <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-5 py-3 text-lg whitespace-pre-wrap ${message.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-gray-600 text-gray-200 rounded-bl-none'
                }`}>
                {message.content}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="flex space-x-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Kirim pesan..."
            className="flex-grow px-5 py-3 text-lg rounded-xl bg-gray-700 text-white border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 placeholder-gray-400"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="px-6 py-3 text-lg rounded-xl bg-gradient-to-r from-yellow-400 to-gray-600 mb-6 text-white font-bold shadow-lg hover:from-gray-600 hover:to-yellow-400 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Proses' : 'Kirim'}
          </button>
        </form>
      </div>
    </div>
  );
}
