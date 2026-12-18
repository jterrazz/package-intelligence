import { NoObjectGeneratedError } from 'ai';

/** Tries a structured generation once more if the SDK cannot parse or validate its answer. */
export async function retryInvalidOutput<T>(generate: () => Promise<T>): Promise<T> {
    try {
        return await generate();
    } catch (error) {
        if (!NoObjectGeneratedError.isInstance(error)) {
            throw error;
        }
        return await generate();
    }
}
