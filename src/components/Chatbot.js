import React, { useState, useRef, useEffect } from 'react';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "👋 Hi! I'm the Physical AI Assistant. Ask me anything from the textbook!", sender: "bot" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(scrollToBottom, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { text: input, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      // Connect to your local Brain
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMessage.text }),
      });
      
      const data = await response.json();
      const botMessage = { text: data.answer, sender: "bot" };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { text: "⚠️ Error: The Brain (Server) is disconnected. Make sure 'main.py' is running!", sender: "bot" }]);
    }
    setLoading(false);
  };

  // --- STYLES ---
  const styles = {
    chatButton: {
      position: 'fixed',
      bottom: '30px',
      right: '30px',
      backgroundColor: '#2e8555', // Docusaurus Green
      color: 'white',
      border: 'none',
      borderRadius: '50%',
      width: '60px',
      height: '60px',
      fontSize: '30px',
      cursor: 'pointer',
      boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
      zIndex: 9999,
      transition: 'transform 0.2s',
    },
    chatWindow: {
      position: 'fixed',
      bottom: '100px',
      right: '30px',
      width: '380px',
      height: '600px',
      backgroundColor: '#ffffff',
      borderRadius: '15px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 9999,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      overflow: 'hidden',
      border: '1px solid #e0e0e0',
    },
    header: {
      background: 'linear-gradient(135deg, #2e8555 0%, #4ca876 100%)',
      color: 'white',
      padding: '15px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid #ddd',
    },
    messageArea: {
      flex: 1,
      padding: '20px',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '15px',
      backgroundColor: '#f9f9f9',
    },
    bubble: {
      padding: '12px 16px',
      borderRadius: '15px',
      maxWidth: '85%',
      lineHeight: '1.4',
      fontSize: '14px',
    },
    userBubble: {
      alignSelf: 'flex-end',
      backgroundColor: '#2e8555',
      color: 'white',
      borderBottomRightRadius: '2px',
    },
    botBubble: {
      alignSelf: 'flex-start',
      backgroundColor: '#e9ecef',
      color: '#333',
      borderBottomLeftRadius: '2px',
      boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
    },
    inputArea: {
      padding: '15px',
      borderTop: '1px solid #eee',
      backgroundColor: 'white',
      display: 'flex',
      gap: '10px',
    },
    input: {
      flex: 1,
      padding: '12px',
      borderRadius: '25px',
      border: '1px solid #ddd',
      outline: 'none',
      fontSize: '14px',
    },
    sendButton: {
      backgroundColor: '#2e8555',
      color: 'white',
      border: 'none',
      borderRadius: '50%',
      width: '40px',
      height: '40px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    footer: {
      textAlign: 'center',
      fontSize: '10px',
      color: '#aaa',
      padding: '5px',
      backgroundColor: '#f9f9f9',
    }
  };

  return (
    <>
      <button 
        style={styles.chatButton} 
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
      >
        {isOpen ? '✕' : '🤖'}
      </button>

      {isOpen && (
        <div style={styles.chatWindow}>
          <div style={styles.header}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 'bold' }}>AI Assistant</div>
              <div style={{ fontSize: '11px', opacity: 0.8 }}>Physical AI & Robotics</div>
            </div>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '18px' }}>✕</button>
          </div>

          <div style={styles.messageArea}>
            {messages.map((msg, index) => (
              <div key={index} style={{ ...styles.bubble, ...(msg.sender === "user" ? styles.userBubble : styles.botBubble) }}>
                {msg.sender === 'bot' ? (
                   // Render simple markdown-like bolding
                   <span dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br/>') }} />
                ) : msg.text}
              </div>
            ))}
            {loading && (
              <div style={{ alignSelf: 'flex-start', color: '#888', fontSize: '12px', marginLeft: '10px' }}>
                Typing...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div style={styles.inputArea}>
            <input 
              style={styles.input}
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Ask about sensors, robots..."
            />
            <button style={styles.sendButton} onClick={sendMessage}>➤</button>
          </div>
          
          <div style={styles.footer}>
            Created by TKR
          </div>
        </div>
      )}
    </>
  );
}