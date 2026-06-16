import { Calendar, Target, Clock, Edit, Trash2, Dumbbell, FileText, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Member } from '../../types';
import { formatDisplayDate, calculateAge } from '../../utils/date';

interface MemberCardProps {
  member: Member;
  onEdit: (member: Member) => void;
  onDelete: (id: string) => void;
}

const levelLabels = {
  beginner: '初级',
  intermediate: '中级',
  advanced: '高级'
};

const levelColors = {
  beginner: 'badge-success',
  intermediate: 'badge-warning',
  advanced: 'badge-danger'
};

export default function MemberCard({ member, onEdit, onDelete }: MemberCardProps) {
  const navigate = useNavigate();
  const age = calculateAge(member.birthDate);

  return (
    <div className="card p-5 group animate-fade-in">
      <div className="flex items-start gap-4">
        <img
          src={member.avatar}
          alt={member.name}
          className="w-16 h-16 rounded-xl object-cover ring-2 ring-dark-700 group-hover:ring-primary-500/50 transition-all"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=F97316&color=fff&size=128`;
          }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-display font-semibold text-lg truncate">{member.name}</h3>
            <span className={`badge ${levelColors[member.level]}`}>
              {levelLabels[member.level]}
            </span>
          </div>
          <p className="text-sm text-dark-400">
            {member.gender === 'male' ? '男' : '女'} · {age}岁 · {member.height}cm
          </p>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(member)}
            className="p-2 rounded-lg hover:bg-dark-700 transition-colors"
            title="编辑"
          >
            <Edit className="w-4 h-4 text-dark-400 hover:text-primary-500" />
          </button>
          <button
            onClick={() => onDelete(member.id)}
            className="p-2 rounded-lg hover:bg-dark-700 transition-colors"
            title="删除"
          >
            <Trash2 className="w-4 h-4 text-dark-400 hover:text-danger-500" />
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <Target className="w-4 h-4 text-primary-500" />
          <span className="text-dark-300 truncate">{member.goal}</span>
        </div>
        {member.forbiddenExercises && member.forbiddenExercises !== '无' && (
          <div className="flex items-start gap-2 text-sm">
            <span className="w-4 h-4 shrink-0 text-danger-500">⚠</span>
            <span className="text-danger-400 text-xs">禁忌: {member.forbiddenExercises}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-dark-700">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-2xl font-display font-bold text-primary-500">
            <Clock className="w-5 h-5" />
            {member.remainingSessions}
          </div>
          <p className="text-xs text-dark-400">剩余课时</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-sm text-dark-300">
            <Calendar className="w-4 h-4" />
            <span className="truncate">{formatDisplayDate(member.joinDate).slice(5)}</span>
          </div>
          <p className="text-xs text-dark-400">入会日期</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4">
        <button
          onClick={() => navigate(`/plans/${member.id}`)}
          className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-dark-700 transition-colors group/btn"
        >
          <Dumbbell className="w-5 h-5 text-dark-400 group-hover/btn:text-primary-500 transition-colors" />
          <span className="text-xs text-dark-400 group-hover/btn:text-dark-200">计划</span>
        </button>
        <button
          onClick={() => navigate(`/records/${member.id}`)}
          className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-dark-700 transition-colors group/btn"
        >
          <FileText className="w-5 h-5 text-dark-400 group-hover/btn:text-success-500 transition-colors" />
          <span className="text-xs text-dark-400 group-hover/btn:text-dark-200">记录</span>
        </button>
        <button
          onClick={() => navigate(`/assessments/${member.id}`)}
          className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-dark-700 transition-colors group/btn"
        >
          <TrendingUp className="w-5 h-5 text-dark-400 group-hover/btn:text-warning-500 transition-colors" />
          <span className="text-xs text-dark-400 group-hover/btn:text-dark-200">体测</span>
        </button>
      </div>
    </div>
  );
}
