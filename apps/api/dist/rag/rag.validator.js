"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateAnswer = validateAnswer;
const NUMBER_PATTERN = /\d{4}年|\d+天|\d+%|\d+元|\d+小时|\d+次/g;
function validateAnswer(answer, chunks) {
    const answerNumbers = answer.match(NUMBER_PATTERN) || [];
    const chunkText = chunks.map((c) => c.content).join('');
    const chunkNumbers = chunkText.match(NUMBER_PATTERN) || [];
    const suspicious = answerNumbers.filter((n) => !chunkNumbers.includes(n));
    return {
        passed: suspicious.length === 0,
        suspiciousNumbers: suspicious,
    };
}
//# sourceMappingURL=rag.validator.js.map