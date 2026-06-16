import { NavLink, useLocation } from 'react-router-dom';
import { Users, Calendar, Dumbbell, FileText, TrendingUp, Menu, X } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';

const navItems = [
  { path: '/', icon: Users, label: '会员列表' },
  { path: '/calendar', icon: Calendar, label: '预约日历' },
];

export default function Sidebar() {
  const location = useLocation();
  const { sidebarCollapsed: collapsed, toggleSidebar } = useUIStore();

  const getDynamicNavItems = () => {
    const memberId = location.pathname.match(/\/(plans|records|assessments)\/([^/]+)/)?.[2];
    if (memberId) {
      return [
        { path: `/plans/${memberId}`, icon: Dumbbell, label: '训练计划' },
        { path: `/records/${memberId}`, icon: FileText, label: '课后记录' },
        { path: `/assessments/${memberId}`, icon: TrendingUp, label: '体测对比' },
      ];
    }
    return [];
  };

  const dynamicItems = getDynamicNavItems();

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-dark-900/95 backdrop-blur-lg border-r border-dark-800 transition-all duration-300 z-40 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-4 border-b border-dark-800">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-glow">
                <Dumbbell className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-display font-bold text-lg gradient-text">智慧体育</h1>
                <p className="text-xs text-dark-400">训练管理系统</p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-glow">
              <Dumbbell className="w-5 h-5 text-white" />
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg hover:bg-dark-800 transition-colors"
          >
            {collapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className={`text-xs font-medium text-dark-500 uppercase tracking-wider mb-2 ${collapsed ? 'text-center' : 'px-4'}`}>
            {collapsed ? '≡' : '主导航'}
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`
              }
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}

          {dynamicItems.length > 0 && (
            <>
              <div className="border-t border-dark-800 my-3" />
              <div className={`text-xs font-medium text-dark-500 uppercase tracking-wider mb-2 ${collapsed ? 'text-center' : 'px-4'}`}>
                {collapsed ? '◇' : '会员功能'}
              </div>
              {dynamicItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`
                  }
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div className="p-3 border-t border-dark-800">
          <div className={`text-xs text-dark-500 ${collapsed ? 'text-center' : 'px-4'}`}>
            {collapsed ? 'v1.0' : '版本 v1.0.0'}
          </div>
        </div>
      </div>
    </aside>
  );
}
