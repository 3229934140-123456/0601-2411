import { ArrowLeft, Download, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAssessmentStore } from '../../store/useAssessmentStore';
import { formatDisplayDate, isDateExpired } from '../../utils/date';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  backPath?: string;
  actions?: React.ReactNode;
}

export default function PageHeader({ title, subtitle, showBack, backPath, actions }: PageHeaderProps) {
  const navigate = useNavigate();
  const { getUpcomingReminders } = useAssessmentStore();
  const reminders = getUpcomingReminders();
  const expiredReminders = reminders.filter(r => isDateExpired(r.nextReminder));

  return (
    <header className="bg-dark-900/80 backdrop-blur-lg border-b border-dark-800 sticky top-0 z-30">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          {showBack && (
            <button
              onClick={() => navigate(backPath || '/')}
              className="p-2 rounded-lg hover:bg-dark-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-xl font-display font-bold">{title}</h2>
            {subtitle && <p className="text-sm text-dark-400">{subtitle}</p>}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {actions}
          
          <div className="relative">
            <button className="p-2 rounded-lg hover:bg-dark-800 transition-colors relative">
              <Bell className="w-5 h-5" />
              {(reminders.length > 0 || expiredReminders.length > 0) && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse-soft">
                  {reminders.length + expiredReminders.length}
                </span>
              )}
            </button>
            
            {reminders.length > 0 && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-dark-800 border border-dark-700 rounded-xl shadow-2xl p-3 hidden group-hover:block">
                <h4 className="font-medium mb-2 text-sm">体测提醒</h4>
                {reminders.slice(0, 5).map(r => (
                  <div key={r.id} className="py-2 border-b border-dark-700 last:border-0">
                    <p className="text-sm">会员ID: {r.memberId}</p>
                    <p className={`text-xs ${isDateExpired(r.nextReminder) ? 'text-danger-500' : 'text-warning-500'}`}>
                      复测日期: {formatDisplayDate(r.nextReminder)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
