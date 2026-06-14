import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';

export default function UnassignedBanner() {
  const navigate = useNavigate();
  const { getUnassignedCount, familyMembers } = useStore();
  const counts = getUnassignedCount();

  const total = counts.answers + counts.events + counts.photos;

  if (total === 0 || familyMembers.length === 0) return null;

  const parts: string[] = [];
  if (counts.answers > 0) parts.push(`${counts.answers} 条回答`);
  if (counts.events > 0) parts.push(`${counts.events} 个事件`);
  if (counts.photos > 0) parts.push(`${counts.photos} 张照片`);

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
      <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-amber-800 font-medium">
          有 {parts.join('、')} 未关联家庭成员
        </p>
        <p className="text-xs text-amber-600 mt-0.5">
          建议补充归属信息，方便按成员查看和导出
        </p>
      </div>
      <button
        onClick={() => navigate('/members')}
        className="flex-shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-700 text-sm font-medium hover:bg-amber-200 transition-colors"
      >
        去补全
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
