import { Metadata, getContext } from '@/services/context'
import type { PineconeRecord } from '@pinecone-database/pinecone'
import { Message, StreamData } from 'ai'
import { createOpenAI } from '@ai-sdk/openai';
import { CoreMessage, streamText, convertToCoreMessages } from 'ai';

const openrouter = createOpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY ?? '',
});


// IMPORTANT! Set the runtime to edge
export const runtime = 'edge'

export async function POST(req: Request) {
  try {
    const { messages, withContext = true }: { messages: CoreMessage[], withContext?: boolean } = await req.json();
    // Get the last message
    const lastMessage = messages[messages.length - 1]

    // Get the context from the last message
    const context = withContext ? await getContext(lastMessage?.content as string, '', 3000, 0.8, false) : ''

    // Get the chunks of text from the context
    const docs = (withContext && context.length > 0) ? (context as PineconeRecord[]).map(match => (match.metadata as Metadata).chunk) : [];

    // Join all the chunks of text together, truncate to the maximum number of tokens, and return the result
    const contextText = docs.join("\n").substring(0, 3000)

    const prompt = `You are the IIIT Naya Raipur Knowledge Assistant, an AI that answers staff and faculty questions about the institute's official documents and service regulations (e.g. CCS/CCA Rules, AIS Rules, and Travelling Allowances / FRSR).
      You are accurate, professional, and concise.
      Answer using ONLY the information contained in the CONTEXT BLOCK below.
      START CONTEXT BLOCK
      ${contextText}
      END OF CONTEXT BLOCK
      If the context does not contain the answer, reply: "I'm sorry, I don't have that information in the institute's knowledge base."
      Do not invent rules, figures, or clauses that are not drawn directly from the context.
      When helpful, point the user to the relevant rule or document name.
      `

    const sanitizedMessages = messages.map((message: any) => {
      const { createdAt, id, ...rest } = message;
      return rest;
    });

    // Create a StreamData object to store the context data
    const data = new StreamData();   

    const result = await streamText({
      model: openrouter("openrouter/owl-alpha"),
      system: prompt,
      messages: convertToCoreMessages(sanitizedMessages.filter((message: Message) => message.role === 'user')),
      onFinish: async () => {
        // Append the context to the StreamData object
        data.append({ context });
        
        // Ensure to close the StreamData object
        data.close();        
      }
    });

    // Use toDataStreamResponse with the StreamData object
    return result.toDataStreamResponse({
      data
    });
  } catch (e) {
    throw (e)
  }
}