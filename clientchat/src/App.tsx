import { useState, useEffect, type FormEvent } from 'react'
import { Chat, GoogleGenAI } from "@google/genai";

import './App.css'

const SESSION_KEY = "API_KEY";

interface Message {
  id: number;
  text: string;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [apiKey, setApiKey] = useState<string>("");
  const [genai, setGenAI] = useState<GoogleGenAI>();
  const [chatClient, setChatClient] = useState<Chat>();
  const [apiKeyInput, setApiKeyInput] = useState<string>("");

  useEffect(() => {
    const key = sessionStorage.getItem(SESSION_KEY) || "";
    setApiKey(key);
    setApiKeyInput(key);
  }, []);

  useEffect(() => {
    const ai = new GoogleGenAI({apiKey: apiKey});
    const chat = ai.chats.create({
        model: "gemini-2.5-flash"
    });
    setGenAI(ai);
    setChatClient(chat);
  }, [apiKey]);

  // メッセージ送信
  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !apiKey) return;
    if(chatClient){
      const res = await chatClient.sendMessage({message: input,});
      setMessages([...messages, {id: Date.now(), text: input}, {id: Date.now(), text: res.text ? res.text : "No response"}]);
    }
    setInput("");
  };

  return (
    <div>
      <h2>チャット</h2>
      {/* APIキー設定フィールド */}
      <div style={{ marginBottom: 12 }}>
        <input
          type="text"
          value={apiKeyInput}
          onChange={e => setApiKeyInput(e.target.value)}
          placeholder="APIキーを入力"
          style={{ width: 240, marginRight: 8 }}
        />
        <button
          onClick={() => {
            sessionStorage.setItem(SESSION_KEY, apiKeyInput);
            setApiKey(apiKeyInput);
          }}
          disabled={!apiKeyInput.trim()}
        >
          設定
        </button>
      </div>
      <div style={{ border: "1px solid #ccc", height: 200, overflowY: "auto", marginBottom: 8 }}>
        {messages.map((msg) => (
          <div key={msg.id}>{msg.text}</div>
        ))}
      </div>
      <form onSubmit={sendMessage}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="メッセージを入力"
        />
        <button type="submit" disabled={!apiKey.trim()}>送信</button>
      </form>
    </div>
  );
}

export default App
