"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var KeywordSearchService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KeywordSearchService = exports.HR_KEYWORDS = void 0;
const common_1 = require("@nestjs/common");
const minisearch_1 = __importDefault(require("minisearch"));
const synonyms_1 = require("./synonyms");
exports.HR_KEYWORDS = [
    '年假',
    '年休假',
    '带薪休假',
    '请假',
    '休假',
    '报销',
    '发票',
    '差旅',
    '交通费',
    '住宿费',
    '通讯补贴',
    '补贴',
    '交通补贴',
    '餐补',
    '食补',
    '饭贴',
    '午餐补贴',
    '餐饮补贴',
    '晋升',
    '升职',
    '考核',
    '绩效',
    '评估',
    '调薪',
    '考勤',
    '打卡',
    '迟到',
    '早退',
    '旷工',
    '加班',
    '弹性工作',
    '福利',
    '社保',
    '公积金',
    '医疗保险',
    '体检',
    '节日',
    '工资',
    '薪资',
    '薪酬',
    '离职',
    '入职',
    '转正',
    '劳动合同',
];
const MINISEARCH_OPTIONS = {
    fields: ['title', 'content', 'category'],
    storeFields: ['id', 'heading', 'documentTitle', 'categoryName'],
    searchOptions: {
        boost: { title: 3, content: 1.5, category: 1 },
        prefix: true,
        fuzzy: 0.2,
    },
};
let KeywordSearchService = KeywordSearchService_1 = class KeywordSearchService {
    constructor() {
        this.logger = new common_1.Logger(KeywordSearchService_1.name);
        this.miniSearch = null;
        this.indexedChunks = new Map();
    }
    buildIndex(chunks) {
        this.logger.log(`Building BM25 index with ${String(chunks.length)} documents...`);
        this.indexedChunks.clear();
        this.miniSearch = new minisearch_1.default(MINISEARCH_OPTIONS);
        const docs = chunks.map((chunk, idx) => {
            const id = String(idx);
            this.indexedChunks.set(id, chunk);
            return {
                id,
                title: `${chunk.heading} ${chunk.documentTitle}`,
                content: chunk.content,
                category: chunk.categoryName,
                heading: chunk.heading,
                documentTitle: chunk.documentTitle,
                categoryName: chunk.categoryName,
                ref: chunk,
            };
        });
        this.miniSearch.addAll(docs);
        this.logger.log(`BM25 index built: ${String(this.miniSearch.documentCount)} documents indexed`);
    }
    search(query, topK) {
        if (!this.miniSearch || this.miniSearch.documentCount === 0) {
            this.logger.warn('BM25 index not built, returning empty results');
            return [];
        }
        const expandedQuery = (0, synonyms_1.expandQuery)(query);
        if (expandedQuery !== query) {
            this.logger.log(`Query expanded with synonyms: "${query}" → "${expandedQuery}"`);
        }
        const raw = this.miniSearch.search(expandedQuery, {
            prefix: true,
            fuzzy: 0.2,
        });
        const top = raw.slice(0, topK);
        if (top.length === 0)
            return [];
        const rawResults = top.map((r) => {
            const id = String(r.id);
            const chunk = this.indexedChunks.get(id);
            if (!chunk)
                return null;
            return {
                ...chunk,
                source: 'keyword',
                similarity: r.score,
                normalizedScore: r.score,
            };
        });
        const results = rawResults.filter((r) => r !== null);
        return this.normalizeScores(results);
    }
    normalizeScores(results) {
        if (results.length === 0)
            return results;
        const scores = results.map((r) => r.similarity);
        const min = Math.min(...scores);
        const max = Math.max(...scores);
        if (max === min) {
            return results.map((r) => ({ ...r, normalizedScore: 1.0 }));
        }
        return results.map((r) => ({
            ...r,
            normalizedScore: (r.similarity - min) / (max - min),
        }));
    }
    isReady() {
        return this.miniSearch !== null && this.miniSearch.documentCount > 0;
    }
};
exports.KeywordSearchService = KeywordSearchService;
exports.KeywordSearchService = KeywordSearchService = KeywordSearchService_1 = __decorate([
    (0, common_1.Injectable)()
], KeywordSearchService);
//# sourceMappingURL=keyword-search.service.js.map