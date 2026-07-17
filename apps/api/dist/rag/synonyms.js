"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_SYNONYM_EXPANSION = exports.SYNONYM_MAP = void 0;
exports.expandQuery = expandQuery;
exports.SYNONYM_MAP = {
    年假: ['年休假', '带薪年假', '带薪休假'],
    病假: ['病事假', '医疗假', '病休'],
    医保: ['医疗保险', '医保卡', '基本医疗保险'],
    社保: ['社会保险', '五险', '五险一金'],
    公积金: ['住房公积金', '住房基金'],
    加班: ['加班加点', '超时工作', '延时工作'],
    调休: ['补休', '调休假'],
    报销: ['报账', '费用报销', '差旅报销'],
    入职: ['报到', '新员工入职'],
    离职: ['辞职', '解除劳动合同'],
    绩效: ['绩效考核', 'KPI', 'OKR'],
    薪资: ['工资', '薪水', '薪酬', '待遇'],
    晋升: ['升职', '晋级', '提拔'],
    福利: ['员工福利', '企业福利', '公司福利'],
    打卡: ['考勤打卡', '签到'],
    补贴: ['补助', '津贴', '补助金'],
};
exports.MAX_SYNONYM_EXPANSION = 3;
function expandQuery(query) {
    let expanded = query;
    const matched = [];
    for (const [term, synonyms] of Object.entries(exports.SYNONYM_MAP)) {
        if (term.length >= 2 && query.includes(term)) {
            matched.push(term);
            for (const syn of synonyms) {
                if (!expanded.includes(syn)) {
                    expanded += ' ' + syn;
                    if (matched.length * exports.MAX_SYNONYM_EXPANSION <= synonyms.length)
                        break;
                }
            }
        }
    }
    return expanded;
}
//# sourceMappingURL=synonyms.js.map