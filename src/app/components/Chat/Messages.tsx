import { UserIcon } from "@/assets/icons/user";
import { Typography } from "@mui/material";
import Popover from "@mui/material/Popover";
import type { PineconeRecord } from "@pinecone-database/pinecone";
import { Message } from "ai";
import Image from "next/image";
import { useRef, useState } from "react";

export default function Messages({
  messages,
  context,
}: {
  messages: Message[];
  context?: { context: PineconeRecord[] }[];
}) {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [anchorEls, setAnchorEls] = useState<{ [key: string]: HTMLButtonElement | null }>({});

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>, messageId: string, chunkId: string) => {
    setAnchorEls((prev) => ({ ...prev, [`${messageId}-${chunkId}`]: event.currentTarget }));
  };

  const handleClose = (messageId: string, chunkId: string) => {
    setAnchorEls((prev) => ({ ...prev, [`${messageId}-${chunkId}`]: null }));
  };

  const styles = {
    lightGrey: { color: "#72788D" },
    placeholder: { fontSize: 13, marginTop: 14 },
  };

  return (
    <div className="rounded-lg overflow-y-auto flex-grow flex flex-col justify-end h-full px-5">
      {messages.length === 0 && (
        <div className="flex h-full w-full justify-center items-center">
          <div className="text-center">
            <div className="flex justify-center">
              <Image
                src="/iiit-logo.png"
                alt="IIIT Naya Raipur"
                width={72}
                height={72}
                className="rounded-full opacity-90"
              />
            </div>
            <div style={{ ...styles.lightGrey, ...styles.placeholder }}>
              Ask anything from IIIT Naya Raipur&apos;s knowledge base
            </div>
            <div style={{ color: "#9aa0b4", fontSize: 12, marginTop: 4 }}>
              CCS/CCA Rules &nbsp;·&nbsp; AIS Rules &nbsp;·&nbsp; Travelling Allowances (FRSR)
            </div>
          </div>
        </div>
      )}
      {messages?.map((message, index) => {
        const isAssistant = message.role === "assistant";
        const entry = isAssistant && context && context[Math.floor(index / 2)];

        return (
          <div key={message.id} className="my-2 ml-3 pt-2 transition-shadow duration-200 flex slide-in-bottom">
            <div className="p-2 flex items-start">
              {isAssistant ? (
                <Image
                  src="/iiit-logo.png"
                  alt="Assistant"
                  width={32}
                  height={32}
                  className="rounded-full bg-white"
                />
              ) : (
                <UserIcon />
              )}
            </div>
            <div className="ml-2 mt-1.5 flex items-center">
              <div className="flex flex-col">
                <div className="font-bold" style={{ color: isAssistant ? "#1a237e" : "#333" }}>
                  {isAssistant ? "IIIT Knowledge Assistant" : "You"}
                </div>
                <div>{message.content}</div>
                {entry && entry.context.length > 0 && (
                  <div className="flex text-xs">
                    <div className="text-[#72788D]">Source:</div>
                    {entry.context.map((chunk, idx) => (
                      <div key={idx}>
                        <button
                          onMouseEnter={(event: React.MouseEvent<HTMLButtonElement>) =>
                            handleClick(event, message.id, chunk.id)
                          }
                          onMouseLeave={() => handleClose(message.id, chunk.id)}
                          className="ml-2"
                        >
                          [<span className="px-0.5 text-[#1B17F5] underline">{idx + 1}</span>]
                        </button>
                        <Popover
                          id={message.id}
                          open={Boolean(anchorEls[`${message.id}-${chunk.id}`])}
                          anchorEl={anchorEls[`${message.id}-${chunk.id}`]}
                          onClose={() => handleClose(message.id, chunk.id)}
                          disableRestoreFocus
                          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                          transformOrigin={{ vertical: "bottom", horizontal: "center" }}
                          sx={{ width: "60%", pointerEvents: "none" }}
                        >
                          <div className="p-2">
                            <Typography sx={{ fontSize: 12, fontWeight: 400 }}>
                              {chunk.metadata?.chunk}
                            </Typography>
                          </div>
                        </Popover>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}
