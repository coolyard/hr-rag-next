"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var QueryClassifier_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryClassifier = void 0;
const common_1 = require("@nestjs/common");
const keyword_search_service_1 = require("./keyword-search.service");
const WEIGHT_PRESETS = {
    'exact-keyword': { vectorWeight: 0.2, keywordWeight: 0.8, confidence: 0.9 },
    semantic: { vectorWeight: 0.7, keywordWeight: 0.3, confidence: 0.85 },
    mixed: { vectorWeight: 0.4, keywordWeight: 0.6, confidence: 0.8 },
};
let QueryClassifier = QueryClassifier_1 = class QueryClassifier {
    constructor() {
        this.logger = new common_1.Logger(QueryClassifier_1.name);
    }
    classify(query) {
        const keywordMatches = keyword_search_service_1.HR_KEYWORDS.filter((kw) => kw.length >= 2 && query.includes(kw));
        const hasColloquialMarkers = /感觉|我想|想问问|怎么|怎么样|如何|是不是|能不能|可不可以/.test(query);
        const keywordDensity = keywordMatches.length / Math.max(query.length, 1);
        let category;
        if (keywordDensity > 0.15 && keywordMatches.length >= 1 && !hasColloquialMarkers) {
            category = 'exact-keyword';
        }
        else if (keywordMatches.length === 0 || (hasColloquialMarkers && keywordDensity < 0.08)) {
            category = 'semantic';
        }
        else {
            category = 'mixed';
        }
        const preset = WEIGHT_PRESETS[category];
        this.logger.log(`Query classified as "${category}" (keywords: ${String(keywordMatches.length)}, density: ${keywordDensity.toFixed(3)}, colloquial: ${String(hasColloquialMarkers)}) → v:${String(preset.vectorWeight)} k:${String(preset.keywordWeight)}`);
        return {
            category,
            confidence: preset.confidence,
            vectorWeight: preset.vectorWeight,
            keywordWeight: preset.keywordWeight,
        };
    }
};
exports.QueryClassifier = QueryClassifier;
exports.QueryClassifier = QueryClassifier = QueryClassifier_1 = __decorate([
    (0, common_1.Injectable)()
], QueryClassifier);
//# sourceMappingURL=query-classifier.js.map