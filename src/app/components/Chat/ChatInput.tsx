import { UpArrowSvg } from '@/assets/svg/upArrow';
import React, { FormEvent } from 'react';

interface ChatInputProps {
    input: string;
    handleInputChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    handleMessageSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const styles = {
    container: { border: "1px solid #738FAB1F", padding: 30 },
    form: { border: "1px solid #738FAB80", borderRadius: 4 },
    svg: { background: "black", margin: 9, borderRadius: 4 },
    hint: { position: "absolute", top: 10, right: 35, fontSize: 12, color: "#72788D" }
};

const ChatInput: React.FC<ChatInputProps> = ({ input, handleInputChange, handleMessageSubmit }) => {
    return (
        <div style={styles.container} className="w-full">
            <form
                onSubmit={handleMessageSubmit}
                className="bg-white rounded-lg relative"
            >
                <div style={styles.form}>
                    <input
                        type="text"
                        className="input-glow appearance-none w-full py-2 px-3 leading-tight focus:outline-none focus:shadow-outline pl-3 pr-10 transition-shadow duration-200"
                        value={input}
                        onChange={handleInputChange}
                        placeholder="Ask about institute rules, allowances, regulations..."
                        maxLength={105}
                    />
                    <div style={{ ...styles.hint, position: "absolute" as "absolute", visibility: `${input.length > 0 ? "visible" : "hidden"}` }}>Hit enter to send</div>
                    <UpArrowSvg />
                </div>
            </form>
        </div>
    );
};

export default ChatInput;
