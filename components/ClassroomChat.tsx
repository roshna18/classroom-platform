"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Message = {
  _id: string;
  message: string;
  senderName: string;
  senderRole: "teacher" | "student";
  createdAt: string;
};

type ClassroomChatProps = {
  classroomId: string;
};

export default function ClassroomChat({ classroomId }: ClassroomChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [sending, setSending] = useState(false);

  const chatBoxRef = useRef<HTMLDivElement | null>(null);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/classrooms/${classroomId}/messages`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setMessages(data);
      } else {
        setMessages([]);
      }
    } catch {
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  }, [classroomId]);

  useEffect(() => {
    void fetchMessages();

    const interval = window.setInterval(() => {
      void fetchMessages();
    }, 3000);

    return () => {
      window.clearInterval(interval);
    };
  }, [fetchMessages]);

  useEffect(() => {
    if (!chatBoxRef.current) {
      return;
    }

    chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
  }, [messages]);

  async function handleSendMessage(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!message.trim()) {
      return;
    }

    setSending(true);

    try {
      const res = await fetch(`/api/classrooms/${classroomId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: message.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to send message");
        return;
      }

      setMessage("");
      await fetchMessages();
    } catch {
      alert("Something went wrong while sending message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="card-premium rounded-[2rem] p-6 md:p-8">
      <div className="mb-6">
        <p className="text-[#6f1d2f] uppercase tracking-[0.22em] text-xs font-black mb-2">
          Classroom Discussion
        </p>

        <h2 className="text-4xl font-black">Classroom Chat</h2>

        <p className="text-[#5c4b51] mt-2">
          Ask questions, share updates, and discuss lessons with your class.
        </p>
      </div>

      <div
        ref={chatBoxRef}
        className="h-[420px] overflow-y-auto rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5 mb-5"
      >
        {loadingMessages ? (
          <p className="text-[#5c4b51]">Loading messages...</p>
        ) : messages.length === 0 ? (
          <div className="h-full grid place-items-center text-center">
            <div>
              <h3 className="text-2xl font-black mb-2">No messages yet</h3>

              <p className="text-[#5c4b51]">
                Start the classroom discussion.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((chatMessage) => (
              <div
                key={chatMessage._id}
                className="rounded-3xl bg-white border border-[#6f1d2f]/10 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <p className="font-black text-[#6f1d2f]">
                    {chatMessage.senderName || "User"}
                  </p>

                  <span className="text-xs font-bold text-[#5c4b51] capitalize">
                    {chatMessage.senderRole} •{" "}
                    {new Date(chatMessage.createdAt).toLocaleString()}
                  </span>
                </div>

                <p className="text-[#241316] leading-7 whitespace-pre-wrap">
                  {chatMessage.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSendMessage}
        className="flex flex-col md:flex-row gap-4"
      >
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a classroom message..."
          className="flex-1 border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
        />

        <button
          disabled={sending}
          className="btn-burgundy px-8 py-4 rounded-2xl font-black disabled:opacity-60"
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </section>
  );
}