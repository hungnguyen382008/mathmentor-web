"use client";

import React, { useState, useEffect } from "react";

interface Message {
  sender: "user" | "ai";
  text: string;
}

interface HistoryItem {
  user: string;
  ai: string;
}

interface PDFFile {
  name: string;
  url: string; // Đường dẫn để hiển thị file trực tiếp
}

export default function MathMentorApp() {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "ai",
      text: "Xin chào! Mình là Gia sư Toán học AI. Hãy gửi cho mình một bài toán về Xác suất, Tổ hợp hoặc Thống kê để chúng ta cùng giải từng bước nhé! 📘",
    },
  ]);
  const [input, setInput] = useState("");
  const [chatHistory, setChatHistory] = useState<HistoryItem[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<PDFFile[]>([]);
  const [selectedPdfUrl, setSelectedPdfUrl] = useState<string | null>(null); // Lưu file PDF đang được mở rộng để xem
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch("https://mathmentor-backend-v2.onrender.com/api/chat-history");
      if (response.ok) {
        const data = await response.json();
        setChatHistory(data.history || []);
      }
    } catch (error) {
      console.error("Không thể lấy lịch sử chat:", error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch("https://mathmentor-backend-v2.onrender.com/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessages((prev) => [...prev, { sender: "ai", text: data.response }]);
        setChatHistory(data.history || []);
      } else {
        setMessages((prev) => [...prev, { sender: "ai", text: "❌ Có lỗi xảy ra từ máy chủ Backend." }]);
      }
    } catch (error) {
      console.error("Lỗi kết nối chat:", error);
      setMessages((prev) => [...prev, { sender: "ai", text: "❌ Không thể kết nối đến máy chủ Python Backend." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Vui lòng chỉ tải lên file định dạng PDF.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    // Tạo một đường dẫn ảo tạm thời để có thể tự mở xem file ngay trên trình duyệt của bạn
    const localFileUrl = URL.createObjectURL(file);

    try {
      const response = await fetch("https://mathmentor-backend-v2.onrender.com/api/upload-pdf", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        const newFile: PDFFile = { name: data.filename, url: localFileUrl };
        setUploadedFiles((prev) => [...prev, newFile]);
        setSelectedPdfUrl(localFileUrl); // Tự động mở file xem luôn sau khi tải thành công
        alert(`✅ Đã nạp thành công tài liệu: ${data.filename} vào bộ não AI!`);
      } else {
        alert("❌ Tải file thất bại. Vui lòng kiểm tra lại phía Backend.");
      }
    } catch (error) {
      console.error("Lỗi upload file:", error);
      alert("❌ Không thể kết nối đến máy chủ Python để xử lý PDF.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800 font-sans">
      {/* SIDEBAR BÊN TRÁI */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col justify-between flex-shrink-0">
        <div className="p-4 flex flex-col flex-1 min-h-0">
          {/* Logo Brand */}
          <div className="flex items-center space-x-2 mb-6">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-lg text-gray-900 leading-tight">MathMentor AI</h1>
              <p className="text-xs text-blue-600 font-medium">Socratic Math Tutor</p>
            </div>
          </div>

          {/* CHAT HISTORY SECTION */}
          <div className="mb-6 flex flex-col flex-1 min-h-0">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Lịch sử phòng học</h2>
            <div className="overflow-y-auto space-y-1 flex-1 pr-1">
              {chatHistory.length === 0 ? (
                <p className="text-xs text-gray-400 italic p-2">Chưa có cuộc hội thoại nào.</p>
              ) : (
                chatHistory.map((item, index) => (
                  <div
                    key={index}
                    className="text-sm p-2 rounded-md hover:bg-gray-100 cursor-pointer truncate text-gray-600 border-l-2 border-transparent hover:border-blue-500"
                    title={`Hỏi: ${item.user}`}
                  >
                    💬 {item.user}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* TEXTBOOK DOCS (RAG) SECTION */}
          <div className="flex flex-col h-48 border-t border-gray-100 pt-4 min-h-0">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tài liệu học tập (RAG)</h2>
              <label className="cursor-pointer text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition">
                <input type="file" accept=".pdf" onChange={handleFileUpload} className="hidden" disabled={uploading} />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </label>
            </div>
            <div className="overflow-y-auto space-y-1 flex-1 pr-1">
              {uploading && <div className="text-xs text-blue-500 italic animate-pulse p-2">Đang bóc tách dữ liệu PDF...⏳</div>}
              {uploadedFiles.length === 0 ? (
                <p className="text-xs text-gray-400 italic p-2">Bấm dấu (+) để tải sách Giáo khoa / Đề toán PDF.</p>
              ) : (
                uploadedFiles.map((file, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedPdfUrl(file.url)} // BẤM VÀO ĐÂY ĐỂ MỞ FILE PDF LÊN XEM
                    className={`w-full flex items-center space-x-2 text-xs p-2 rounded border transition text-left truncate ${
                      selectedPdfUrl === file.url
                        ? "bg-blue-50 border-blue-300 text-blue-700 font-medium"
                        : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                    }`}
                    title="Nhấn để mở xem nội dung tài liệu"
                  >
                    <span>📄</span>
                    <span className="truncate flex-1">{file.name}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* VÙNG HIỂN THỊ NỘI DUNG PDF (CHỈ XUẤT HIỆN KHI BẤM CHỌN MỞ TÀI LIỆU) */}
      {selectedPdfUrl && (
        <div className="w-1/2 bg-gray-100 border-r border-gray-200 flex flex-col relative shadow-inner">
          <div className="p-2 bg-white border-b border-gray-200 flex justify-between items-center text-xs px-4">
            <span className="font-medium text-gray-500 uppercase tracking-wider">Trình xem tài liệu PDF đính kèm</span>
            <button 
              onClick={() => setSelectedPdfUrl(null)} // Nút đóng trình xem tài liệu lại
              className="text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full p-1"
              title="Đóng trình xem"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {/* Nhúng trực tiếp file PDF vào giao diện web */}
          <iframe src={selectedPdfUrl} className="w-full flex-1 border-none bg-white"></iframe>
        </div>
      )}

      {/* KHUNG CHAT CHÍNH BÊN PHẢI */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Header buổi học */}
        <div className="p-4 border-b border-gray-200 bg-white flex justify-between items-center shadow-sm">
          <div>
            <h2 className="font-semibold text-gray-800 text-md">Phiên học tư duy tích cực</h2>
            <p className="text-xs text-green-500 flex items-center mt-0.5">
              <span className="h-2 w-2 bg-green-500 rounded-full inline-block mr-1.5 animate-pulse"></span>
              Kết nối tổng đài Gemini 2.5 Flash thông suốt
            </p>
          </div>
        </div>

        {/* Vùng hiển thị nội dung chat */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-2xl px-4 py-3 rounded-2xl shadow-sm leading-relaxed text-sm whitespace-pre-wrap ${
                  msg.sender === "user"
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-gray-100 text-gray-800 rounded-bl-none border border-gray-200"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-50 border border-gray-200 text-gray-500 max-w-xs px-4 py-3 rounded-2xl rounded-bl-none text-sm italic animate-pulse flex items-center space-x-2">
                <span>Gia sư AI đang giải nghĩa toán học... ✍️</span>
              </div>
            </div>
          )}
        </div>

        {/* Khung nhập liệu tin nhắn gửi */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex space-x-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập bài toán Tổ hợp, Xác suất hoặc câu hỏi lý thuyết tại đây..."
              className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm shadow-sm"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-5 py-3 bg-blue-600 text-white rounded-xl font-medium text-sm hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm transition flex items-center space-x-1"
            >
              <span>Gửi</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
} 