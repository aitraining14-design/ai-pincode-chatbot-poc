"use client";

import type { PineconeRecord } from "@pinecone-database/pinecone";
import { useChat } from "ai/react";
import React, { FormEvent, useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import ChatInput from "./ChatInput";
import Messages from "./Messages";

const Chat: React.FC = () => {
  const [context, setContext] = useState<{ context: PineconeRecord[] }[]>([]);

  const { messages, input, handleSubmit, handleInputChange, data } = useChat({
    body: { withContext: true },
  });

  // The API appends one `{ context }` entry per assistant response via StreamData.
  // `data` accumulates them in order, so context[i] maps to the i-th answer.
  useEffect(() => {
    if (data?.length) {
      setContext(
        data
          .map((d) => (d as { context?: PineconeRecord[] }).context)
          .filter((c): c is PineconeRecord[] => Array.isArray(c))
          .map((c) => ({ context: c }))
      );
    }
  }, [data]);

  const bottomChatRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    bottomChatRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const onMessageSubmit = (e: FormEvent<HTMLFormElement>) => {
    handleSubmit(e, { data: { messageId: uuidv4() } });
  };

  return (
    <div id="chat" className="flex flex-col w-full h-full mx-auto max-w-3xl">
      <div className="flex flex-grow flex-col overflow-auto">
        <Messages messages={messages} context={context} />
        <div ref={bottomChatRef} />
      </div>
      <div className="w-full">
        <ChatInput
          input={input}
          handleInputChange={handleInputChange}
          handleMessageSubmit={onMessageSubmit}
        />
      </div>
    </div>
  );
};

export default Chat;
