import React, { useState } from 'react';
import './ChatWidget.css';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hi there! Welcome to Fruitopia. I'm here to help you with fruits, juices, and orders. What can I do for you?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false); // New state for AI feel

//  chatbot logic
  const FAQS = [
  {
    question: "hello",
    answer: "Hello! Welcome to Fruitopia. I'm here to help you find the perfect fruits or juices. What are you looking for today?",
    keywords: ["hello", "hi", "hey", "greetings"]
  },
  {
    question: "what fruits do you sell",
    answer: "We have apples, bananas, mangoes, strawberries, oranges, pineapples and seasonal exotic fruits.",
    keywords: ["fruits", "sell", "available", "variety"]
  },
  {
    question: "do you sell juices",
    answer: "Yes! We offer fresh orange juice, mango smoothies, green detox blends and custom juice mixes.",
    keywords: ["juice", "smoothie", "drink", "blend"]
  },
  {
    question: "delivery",
    answer: "Currently delivery is unavailable. Orders are collected physically from our store.",
    keywords: ["delivery", "shipping", "bring"]
  },
  {
    question: "organic",
    answer: "Yes! All our fruits are organic and sourced from trusted local farms.",
    keywords: ["organic", "healthy", "natural"]
  },
  {
    question: "hours",
    answer: "We are open Monday to Saturday from 8AM to 8PM and Sundays from 10AM to 6PM.",
    keywords: ["hours", "open", "close", "time"]
  }
];

const FOLLOW_UPS = [
  " Anything else you'd like to know?",
  " I can also help you choose a juice blend.",
  " Let me know if you'd like fruit recommendations.",
  " Feel free to ask more questions."
];

const findAnswer = (message) => {
  const userInput = message.toLowerCase().trim();

  if (!userInput) {
    return "It looks like you sent an empty message. How can I help you?";
  }

  let bestMatch = null;
  let bestScore = 0;

  FAQS.forEach(item => {
    let score = 0;

    item.keywords.forEach(keyword => {
      if (userInput.includes(keyword)) {
        score++;
      }
    });

    if (score > bestScore) {
      bestScore = score;
      bestMatch = item.answer;
    }
  });

  if (bestMatch) {
        const followUp =
        FOLLOW_UPS[Math.floor(Math.random() * FOLLOW_UPS.length)];

        if (
        userInput.includes("hello") ||
        userInput.includes("hi") ||
        userInput.includes("thanks") ||
        userInput.includes("bye")
        ) {
        return bestMatch;
        }

        return bestMatch + followUp;
    }

    return "I'm not quite sure I understand that. I can help with fruits, juices, prices, opening hours and orders.";
    };

  const handleSend = () => {
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();

    setInput("");

    setMessages(prev => [
        ...prev,
        { role: "user", text: userMsg }
    ]);

    setIsTyping(true);

    const botReply = findAnswer(userMsg);

    setTimeout(() => {
        setMessages(prev => [
        ...prev,
        { role: "bot", text: botReply }
        ]);

        setIsTyping(false);
    }, 800 + Math.random() * 700);
    };
    // end of chatbot logic

  return (
    <>
      <button className="chat-fab" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <span className="material-icons-outlined">close</span> : <span className="material-icons-outlined">chat</span>}
      </button>

      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <h3>Fruitopia Assistant</h3>
            <button className="close-btn" onClick={() => setIsOpen(false)}>
                <span className="material-icons-outlined">close</span>
            </button>
          </div>
          
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`msg ${msg.role}`}>{msg.text}</div>
            ))}
            
            {/* The Typing Indicator (Bouncing dots) */}
            {isTyping && (
              <div className="msg bot typing-indicator">
                <span></span><span></span><span></span>
              </div>
            )}
          </div>

          <div className="chat-input-area">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              disabled={isTyping} // Disable input while "thinking"
            />
            <button onClick={handleSend} disabled={isTyping}>Send</button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatWidget;