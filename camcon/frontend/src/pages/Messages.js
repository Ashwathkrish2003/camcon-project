import { useState, useEffect, useContext, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import { AuthContext } from "../context/AuthContext";

export default function Messages() {
  const { user, isLoggedIn } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const querySeller = searchParams.get("seller");
  const queryProduct = searchParams.get("product");

  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
    }
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (user?.collegeEmail) {
      fetchConversations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (user?.collegeEmail && querySeller && queryProduct) {
      setActiveChat({ otherEmail: querySeller, productId: { _id: queryProduct, title: "Loading..." } });
      fetchMessages(querySeller, queryProduct);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, querySeller, queryProduct]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const { data } = await axios.get(`/api/v1/messages/conversations/${user.collegeEmail}`);
      setConversations(data.conversations);
      
      // If we aren't directed to a specific chat and we have conversations, load the first one
      if (!querySeller && data.conversations.length > 0 && !activeChat) {
        selectChat(data.conversations[0]);
      }
    } catch (error) {
      console.error("Error fetching conversations", error);
    }
  };

  const fetchMessages = async (otherEmail, productId) => {
    try {
      const { data } = await axios.get(
        `/api/v1/messages?user1=${user.collegeEmail}&user2=${otherEmail}&productId=${productId}`
      );
      setMessages(data.messages);
    } catch (error) {
      console.error("Error fetching messages", error);
    }
  };

  const selectChat = (conv) => {
    setActiveChat(conv);
    if (conv.productId && conv.productId._id) {
      fetchMessages(conv.otherEmail, conv.productId._id);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    try {
      const { data } = await axios.post("/api/v1/messages", {
        senderEmail: user.collegeEmail,
        receiverEmail: activeChat.otherEmail,
        productId: activeChat.productId._id || queryProduct,
        text: newMessage
      });
      setMessages([...messages, data.message]);
      setNewMessage("");
      fetchConversations(); // refresh the sidebar
    } catch (error) {
      console.error("Error sending message", error);
    }
  };

  // Poll for new messages every 5 seconds for the active chat
  useEffect(() => {
    let interval;
    if (activeChat && user) {
      interval = setInterval(() => {
        fetchMessages(activeChat.otherEmail, activeChat.productId._id || queryProduct);
      }, 5000);
    }
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChat, user, queryProduct]);

  return (
    <div style={{ backgroundColor: "#f4f7f6", height: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <div className="container py-4 flex-grow-1" style={{ height: "calc(100vh - 80px)" }}>
        <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
          <div className="row g-0 h-100">
            {/* Sidebar: Conversations List */}
            <div className="col-md-4 border-end h-100 d-flex flexDirection-column bg-white">
              <div className="p-3 border-bottom">
                <h5 className="fw-bold mb-0">Messages</h5>
              </div>
              <div className="overflow-auto flex-grow-1">
                {conversations.length === 0 && !querySeller ? (
                  <p className="text-center text-muted p-4">No conversations yet.</p>
                ) : (
                  <div className="list-group list-group-flush">
                    {conversations.map((conv, idx) => (
                      <button
                        key={idx}
                        className={`list-group-item list-group-item-action p-3 border-0 border-bottom ${activeChat?.otherEmail === conv.otherEmail && activeChat?.productId?._id === conv.productId?._id ? 'bg-light' : ''}`}
                        onClick={() => selectChat(conv)}
                      >
                        <div className="d-flex w-100 justify-content-between align-items-center">
                          <h6 className="mb-1 fw-bold text-truncate" style={{ maxWidth: "70%" }}>{conv.otherEmail}</h6>
                          <small className="text-muted" style={{ fontSize: "0.75rem" }}>
                            {new Date(conv.createdAt).toLocaleDateString()}
                          </small>
                        </div>
                        <p className="mb-1 text-muted small text-truncate">
                           Item: {conv.productId?.title || "Unknown item"}
                        </p>
                        <small className="text-muted text-truncate d-block" style={{ maxWidth: "90%" }}>
                          {conv.lastMessage}
                        </small>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Main Chat Area */}
            <div className="col-md-8 h-100 d-flex flex-column bg-white position-relative">
              {activeChat ? (
                <>
                  {/* Chat Header */}
                  <div className="p-3 border-bottom d-flex align-items-center bg-white z-index-1">
                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: "45px", height: "45px" }}>
                      👤
                    </div>
                    <div>
                      <h5 className="mb-0 fw-bold">{activeChat.otherEmail}</h5>
                      <span className="text-muted small">
                        Inquiring about: <strong className="text-primary pointer" style={{cursor:'pointer'}} onClick={() => activeChat.productId?._id && navigate(`/product/${activeChat.productId._id}`)}>{activeChat.productId?.title || "Item"}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Chat Messages */}
                  <div className="flex-grow-1 p-4 overflow-auto" style={{ backgroundColor: "#f8f9fa" }}>
                    {messages.length === 0 ? (
                      <div className="text-center text-muted mt-5">
                        <p>Say hi! Start the conversation.</p>
                      </div>
                    ) : (
                      messages.map((msg, index) => {
                        const isMe = msg.senderEmail === user?.collegeEmail;
                        return (
                          <div key={index} className={`d-flex mb-3 ${isMe ? 'justify-content-end' : 'justify-content-start'}`}>
                            <div 
                              className={`p-3 rounded-4 shadow-sm ${isMe ? 'bg-primary text-white' : 'bg-white border'}`}
                              style={{ maxWidth: "70%", borderBottomRightRadius: isMe ? "4px" : "16px", borderBottomLeftRadius: !isMe ? "4px" : "16px" }}
                            >
                              <p className="mb-1">{msg.text}</p>
                              <small className={`${isMe ? 'text-light' : 'text-muted'}`} style={{ fontSize: "0.7rem", opacity: 0.8 }}>
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </small>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-3 bg-white border-top">
                    <form onSubmit={handleSendMessage} className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control rounded-pill px-4"
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        style={{ backgroundColor: "#f4f5f7", border: "1px solid #e1e4e8" }}
                      />
                      <button 
                        type="submit" 
                        className="btn btn-primary rounded-pill px-4 fw-bold"
                        style={{ background: "linear-gradient(90deg, #4b6cb7 0%, #182848 100%)", border: "none" }}
                        disabled={!newMessage.trim()}
                      >
                        Send
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="d-flex flex-column align-items-center justify-content-center h-100 text-muted">
                  <div style={{ fontSize: "4rem", opacity: 0.5 }}>💬</div>
                  <h4 className="mt-3">Your Messages</h4>
                  <p>Select a conversation to start chatting.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
