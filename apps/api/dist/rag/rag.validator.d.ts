export interface ValidationResult {
    passed: boolean;
    suspiciousNumbers: string[];
}
export declare function validateAnswer(answer: string, chunks: Array<{
    content: string;
}>): ValidationResult;
