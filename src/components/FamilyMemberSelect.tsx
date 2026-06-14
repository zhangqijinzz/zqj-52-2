import { Users, User } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';

interface FamilyMemberSelectProps {
  value?: string;
  onChange: (memberId: string | undefined) => void;
}

export default function FamilyMemberSelect({ value, onChange }: FamilyMemberSelectProps) {
  const { familyMembers } = useStore();

  if (familyMembers.length === 0) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-brown-200 bg-brown-50/50 text-brown-400 text-sm">
        <Users className="w-4 h-4" />
        <span>请先在「家庭成员」中添加成员</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {familyMembers.map((member) => (
        <button
          key={member.id}
          type="button"
          onClick={() => onChange(value === member.id ? undefined : member.id)}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all border',
            value === member.id
              ? 'bg-brown-600 text-white border-brown-600 shadow-sm'
              : 'bg-white text-brown-600 border-brown-200 hover:bg-brown-50'
          )}
        >
          {member.avatar ? (
            <img src={member.avatar} alt={member.name} className="w-5 h-5 rounded-full object-cover" />
          ) : (
            <User className="w-3.5 h-3.5" />
          )}
          {member.name}
        </button>
      ))}
    </div>
  );
}
