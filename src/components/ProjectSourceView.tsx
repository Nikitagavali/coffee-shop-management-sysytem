import React, { useState } from 'react';
import { Check, Copy, FileCode2, FolderTree } from 'lucide-react';
import { PROJECT_FILES } from '../data/projectFiles';

export const ProjectSourceView: React.FC = () => {
  const [activePath, setActivePath] = useState(PROJECT_FILES[0].path);
  const [copied, setCopied] = useState(false);

  const selectedFile =
    PROJECT_FILES.find((file) => file.path === activePath) || PROJECT_FILES[0];

  const groups: Array<'Backend & DB' | 'Templates' | 'Static Assets'> = [
    'Backend & DB',
    'Templates',
    'Static Assets',
  ];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 bg-white border border-[#E5D5C3] rounded-xl p-4 h-fit">
        <div className="flex items-center gap-2 pb-3 mb-3 border-b border-[#E5D5C3]">
          <FolderTree className="w-4 h-4 text-[#3E2723]" />
          <h2 className="font-display text-base font-bold text-[#3E2723]">
            Flask + MySQL Project Tree
          </h2>
        </div>

        <div className="space-y-4">
          {groups.map((group) => (
            <div key={group}>
              <div className="text-xs font-semibold text-[#795548] px-2 mb-1.5">
                {group}
              </div>
              <div className="space-y-1">
                {PROJECT_FILES.filter((f) => f.group === group).map((file) => {
                  const isActive = file.path === selectedFile.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setActivePath(file.path)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular flex items-center gap-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#3E2723] text-[#FFF8E7] font-semibold'
                          : 'text-[#2C1B18] hover:bg-[#F5EBDD]'
                      }`}
                    >
                      <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {file.path.replace('coffee_shop_management/', '')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-8 bg-white border border-[#E5D5C3] rounded-xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 bg-[#F5EBDD] border-b border-[#E5D5C3] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono-tabular font-semibold text-[#3E2723]">
            {selectedFile.path}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#3E2723] text-[#FFF8E7] hover:bg-[#2C1B18] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy File'}
          </button>
        </div>
        <pre className="p-4 text-xs font-mono-tabular text-[#2C1B18] bg-[#FFF8E7]/40 overflow-x-auto max-h-[680px] leading-relaxed">
          <code>{selectedFile.content}</code>
        </pre>
      </div>
    </div>
  );
};
