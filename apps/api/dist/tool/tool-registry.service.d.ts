import type { ToolResult } from "../rag/rag.interface";
import type { ToolDefinition } from './tool.interface';
export declare class ToolRegistryService {
    private readonly tools;
    detectTool(query: string): ToolDefinition | null;
    executeTool(name: string, args: Record<string, unknown>): ToolResult;
}
