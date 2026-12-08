
import React, { useState, useEffect, useRef } from "react";
import {
  Bot,
  X,
  Send,
  MessageCircle,
  ShoppingBag,
  Truck,
  RotateCcw,
  Headphones,
} from "lucide-react";
import "./Chatbot.css";

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: "Hi! Welcome to ZAYLO 💚 I'm your shopping assistant. How can I help you today?",
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const getBotResponse = (message) => {
    const text = message.toLowerCase();

    if (
      text.includes("hello") ||
      text.includes("hi") ||
      text.includes("hey")
    ) {
      return "Hello! 👋 Welcome to ZAYLO. How can I help you?";
    }

    if (
      text.includes("order") ||
      text.includes("track") ||
      text.includes("delivery")
    ) {
      return "You can check your order details from your account. Please login and visit your orders section. 📦";
    }

    if (
      text.includes("return") ||
      text.includes("refund") ||
      text.includes("exchange")
    ) {
      return "For returns or refunds, please contact our support team with your order details. We'll help you! 💚";
    }

    if (
      text.includes("offer") ||
      text.includes("discount") ||
      text.includes("deal")
    ) {
      return "Great choice! 🎉 Visit our Flash Deals and Today's Top Deals sections to explore available offers.";
    }

    if (
      text.includes("product") ||
      text.includes("shop") ||
      text.includes("buy")
    ) {
      return "You can explore all products in our Shop section. We have Fashion, Footwear, Electronics and more! 🛍️";
    }

    if (
      text.includes("support") ||
      text.includes("contact") ||
      text.includes("help")
    ) {
      return "Our support team is here to help! Please visit the Help Center page for assistance. 🎧";
    }

    if (
      text.includes("payment") ||
      text.includes("pay")
    ) {
      return "For payment-related questions, please check your checkout details. If you face an issue, contact our support team.";
    }

    if (text.includes("thank")) {
      return "You're welcome! 😊 Happy shopping with ZAYLO!";
    }

    return "Thanks for contacting ZAYLO! 💚 Could you please explain your question in a little more detail?";
  };

  const sendMessage = (message = input) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isTyping) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: trimmedMessage,
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const botMessage = {
        id: Date.now() + 1,
        sender: "bot",
        text: getBotResponse(trimmedMessage),
      };

      setMessages((previous) => [...previous, botMessage]);
      setIsTyping(false);
    }, 900);
  };

  const quickQuestions = [
    {
      label: "Track Order",
      icon: <Truck size={15} />,
      message: "How can I track my order?",
    },
    {
      label: "Returns",
      icon: <RotateCcw size={15} />,
      message: "How can I return a product?",
    },
    {
      label: "Offers",
      icon: <ShoppingBag size={15} />,
      message: "Show me available offers",
    },
    {
      label: "Support",
      icon: <Headphones size={15} />,
      message: "I need customer support",
    },
  ];

  return (
    <div className="zaylo-chatbot">

      {!isOpen && (
        <button
          className="chatbot-launcher"
          onClick={() => setIsOpen(true)}
          aria-label="Open ZAYLO chatbot"
        >
          <MessageCircle size={27} />
          <span className="chatbot-launcher-dot"></span>
        </button>
      )}

      {isOpen && (
        <div className="chatbot-window">

          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">
                <Bot size={25} />
              </div>

              <div>
                <h3>ZAYLO Assistant</h3>
                <p>
                  <span className="online-dot"></span>
                  Online · Shopping Support
                </p>
              </div>
            </div>

            <button
              className="chatbot-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              <X size={22} />
            </button>
          </div>

          <div className="chatbot-messages">

            <div className="chatbot-date">
              TODAY
            </div>

            {messages.map((message) => (
              <div
                key={message.id}
                className={`chatbot-message ${
                  message.sender === "user"
                    ? "user-message"
                    : "bot-message"
                }`}
              >
                {message.sender === "bot" && (
                  <div className="message-avatar">
                    <Bot size={16} />
                  </div>
                )}

                <div className="message-bubble">
                  {message.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="chatbot-message bot-message">
                <div className="message-avatar">
                  <Bot size={16} />
                </div>

                <div className="message-bubble typing-bubble">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-quick-actions">
            <p>Quick questions</p>

            <div className="quick-action-list">
              {quickQuestions.map((item) => (
                <button
                  key={item.label}
                  onClick={() => sendMessage(item.message)}
                  disabled={isTyping}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <form
            className="chatbot-input-area"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type your message..."
              aria-label="Type your message"
            />

            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
            >
              <Send size={19} />
            </button>
          </form>

          <div className="chatbot-footer">
            Powered by <strong>ZAYLO</strong>
          </div>

        </div>
      )}
    </div>
  );
}

export default Chatbot;
