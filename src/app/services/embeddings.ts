import { Pinecone } from '@pinecone-database/pinecone';

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });

export async function getEmbeddings(input: string): Promise<number[]> {
  try {
    const result = await pinecone.inference.embed(
      'multilingual-e5-large',
      [input.replace(/\n/g, ' ')],
      { inputType: 'query', truncate: 'END' }
    );
    const embedding = result.data[0];
    if (!('values' in embedding) || !embedding.values) {
      throw new Error('Pinecone embedding API returned no dense values');
    }
    return embedding.values;
  } catch (e) {
    console.log('Error calling Pinecone embedding API: ', e);
    throw new Error(`Error calling Pinecone embedding API: ${e}`);
  }
}
