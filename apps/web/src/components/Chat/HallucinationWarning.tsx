import React from 'react';

export const HallucinationWarning: React.FC = () => (
  <div className="mt-2 px-3 py-2 bg-warning/10 border-l-[3px] border-warning text-[#e65100] dark:text-[#ffa726] dark:bg-[rgba(255,167,38,0.1)] text-sm rounded-r">
    ⚠️ 回答包含未在文档中验证的数据，请核实
  </div>
);
