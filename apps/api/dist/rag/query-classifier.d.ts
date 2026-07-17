export type QueryCategory = 'exact-keyword' | 'semantic' | 'mixed';
export interface QueryClassification {
    category: QueryCategory;
    confidence: number;
    vectorWeight: number;
    keywordWeight: number;
}
export declare class QueryClassifier {
    private readonly logger;
    classify(query: string): QueryClassification;
}
