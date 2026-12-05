import { useState } from 'react';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hi! I'm your Property Hub assistant. How can I help you find a property today?" }
  ]);
  const [input, setInput] = useState('');

  const quickReplies = [
    'Find rentals in Kampala',
    'Apartments in Naalya',
    'How to avoid scams',
    'Talk to a broker'
  ];

  const handleSend = (text?: string) => {
    const message = text || input;
    if (!message.trim()) return;

    setMessages(prev => [...prev, { role: 'user', text: message }]);
    setInput('');

    // Simple rule-based responses (you can integrate with OpenAI API later)
    setTimeout(() => {
      let response = "I'd be happy to help! Could you tell me more about what you're looking for?";
      
      if (message.toLowerCase().includes('rental') || message.toLowerCase().includes('rent')) {
        response = "Great! We have many verified rentals across Kampala. Would you like to see apartments, houses, or single rooms? You can browse all rentals at /properties?type=rental";
      } else if (message.toLowerCase().includes('naalya')) {
        response = "Naalya has excellent 2-bedroom apartments starting from 800,000 UGX/month. Check out our guide: /guides/apartments-naalya/";
      } else if (message.toLowerCase().includes('scam') || message.toLowerCase().includes('safe')) {
        response = "Safety is our priority! Always: 1) Never pay before viewing, 2) Use verified brokers with the green badge, 3) Check broker reviews. Read our full safety guide at /guides/";
      } else if (message.toLowerCase().includes('broker')) {
        response = "You can contact verified brokers directly through each property listing. Click 'Details' on any property card to see broker info and request contact.";
      } else if (message.toLowerCase().includes('buy') || message.toLowerCase().includes('sale')) {
        response = "Looking to buy? We have verified properties for sale including bungalows in Kisaasi from 180M UGX. Browse at /properties?type=property";
      }

      setMessages(prev => [...prev, { role: 'bot', text: response }]);
    }, 800);
  };

  return (
    <>
      {/* Chat Bubble */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 left-6 z-50 bg-indigo-600 text-white w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-lg hover:scale-110 transition"
        aria-label="Open chat"
      >
        <i className="fas fa-robot"></i>
        {!isOpen && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">1</span>
        )}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-24 left-6 z-50 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden" style={{ maxHeight: '500px' }}>
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white p-4 flex items-center justify-between">
            <div>
              <div className="font-bold flex items-center gap-2">
                <i className="fas fa-robot"></i> Property Hub Assistant
              </div>
              <div className="text-xs text-indigo-200 mt-0.5">Here to help you find a place</div>
            </div>
            <button onClick={() => setIsOpen(false)} className="bg-white/20 hover:bg-white/30 w-8 h-8 rounded-full flex items-center justify-center transition">
              <i className="fas fa-times"></i>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50" style={{ maxHeight: '300px' }}>
            {messages.map((msg, i) => (
              <div key={i} className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${
                msg.role === 'bot' 
                  ? 'bg-white text-slate-800 border border-slate-200 self-start' 
                  : 'bg-indigo-600 text-white self-end ml-auto'
              }`}>
                {msg.text}
              </div>
            ))}
          </div>

          {/* Quick Replies */}
          <div className="px-4 py-2 border-t border-slate-100 bg-white flex flex-wrap gap-2">
            {quickReplies.map((reply, i) => (
              <button
                key={i}
                onClick={() => handleSend(reply)}
                className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full text-xs font-medium hover:bg-indigo-100 transition"
              >
                {reply}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-slate-200 bg-white flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type a question..."
              className="flex-1 border border-slate-200 rounded-full px-4 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <button
              onClick={() => handleSend()}
              className="bg-indigo-600 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-indigo-700 transition"
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
