import { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  User,
  AlertTriangle,
  X,
  Check,
  RefreshCw,
  Edit3,
} from 'lucide-react';
import { useMemberStore } from '../store/useMemberStore';
import { useAppointmentStore } from '../store/useAppointmentStore';
import PageHeader from '../components/Layout/PageHeader';
import Modal from '../components/ui/Modal';
import type { Appointment, CalendarView } from '../types';
import {
  formatDate,
  formatDisplayDate,
  getDaysOfWeek,
  getMonthDays,
  getWeekStart,
  getWeekEnd,
  WEEK_DAYS,
  isToday,
  isSameDay,
  addDays,
  timeToMinutes,
} from '../utils/date';

const statusColors: Record<string, string> = {
  scheduled: 'bg-primary-500/20 text-primary-500 border-primary-500/30',
  completed: 'bg-success-500/20 text-success-500 border-success-500/30',
  cancelled: 'bg-dark-700 text-dark-400 border-dark-600',
  leave: 'bg-warning-500/20 text-warning-500 border-warning-500/30',
  rescheduled: 'bg-info-500/20 text-info-500 border-info-500/30',
};

const statusLabels: Record<string, string> = {
  scheduled: '已预约',
  completed: '已完成',
  cancelled: '已取消',
  leave: '请假',
  rescheduled: '已改期',
};

const typeLabels: Record<string, string> = {
  regular: '常规课',
  makeup: '补课',
};

export default function Calendar() {
  const { members } = useMemberStore();
  const {
    appointments,
    calendarView,
    currentDate,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    checkConflict,
    setCalendarView,
    setCurrentDate,
    getDayAppointments,
    markLeave,
    markMakeup,
  } = useAppointmentStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showMakeupModal, setShowMakeupModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [conflictAlert, setConflictAlert] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Appointment>>({
    memberId: '',
    appointmentDate: formatDate(new Date()),
    startTime: '09:00',
    endTime: '10:00',
    status: 'scheduled',
    type: 'regular',
    notes: '',
  });

  const [makeupData, setMakeupData] = useState({
    newDate: formatDate(addDays(new Date(), 1)),
    newStartTime: '09:00',
    newEndTime: '10:00',
  });

  const currentDateObj = new Date(currentDate);

  const calendarDays = useMemo(() => {
    if (calendarView === 'month') {
      return getMonthDays(currentDateObj.getFullYear(), currentDateObj.getMonth());
    } else if (calendarView === 'week') {
      return getDaysOfWeek(currentDateObj);
    } else {
      return [currentDateObj];
    }
  }, [calendarView, currentDateObj]);

  const handlePrevPeriod = () => {
    const newDate = new Date(currentDateObj);
    if (calendarView === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (calendarView === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
    }
    setCurrentDate(formatDate(newDate));
  };

  const handleNextPeriod = () => {
    const newDate = new Date(currentDateObj);
    if (calendarView === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (calendarView === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(formatDate(newDate));
  };

  const handleToday = () => {
    setCurrentDate(formatDate(new Date()));
  };

  const handleInputChange = (field: keyof Appointment, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setConflictAlert(null);
  };

  const handleAddAppointment = () => {
    if (!formData.memberId || !formData.appointmentDate || !formData.startTime || !formData.endTime) {
      setConflictAlert('请填写完整的预约信息');
      return;
    }

    const checkData = {
      memberId: formData.memberId,
      appointmentDate: formData.appointmentDate,
      startTime: formData.startTime,
      endTime: formData.endTime,
      status: formData.status as Appointment['status'],
      type: formData.type as Appointment['type'],
      notes: formData.notes || '',
    };

    if (checkConflict(checkData)) {
      setConflictAlert('该时间段已有其他预约，请更换时间');
      return;
    }

    try {
      addAppointment(checkData);
      setShowAddModal(false);
      setFormData({
        memberId: '',
        appointmentDate: formatDate(new Date()),
        startTime: '09:00',
        endTime: '10:00',
        status: 'scheduled',
        type: 'regular',
        notes: '',
      });
      setConflictAlert(null);
    } catch (e: any) {
      setConflictAlert(e.message);
    }
  };

  const handleUpdateAppointment = () => {
    if (!selectedAppointment) return;

    const updateData = {
      memberId: formData.memberId || selectedAppointment.memberId,
      appointmentDate: formData.appointmentDate || selectedAppointment.appointmentDate,
      startTime: formData.startTime || selectedAppointment.startTime,
      endTime: formData.endTime || selectedAppointment.endTime,
      status: formData.status as Appointment['status'] || selectedAppointment.status,
      type: formData.type as Appointment['type'] || selectedAppointment.type,
      notes: formData.notes !== undefined ? formData.notes : selectedAppointment.notes,
    };

    if (checkConflict(updateData, selectedAppointment.id)) {
      setConflictAlert('该时间段已有其他预约，请更换时间');
      return;
    }

    try {
      updateAppointment(selectedAppointment.id, updateData);
      setSelectedAppointment(null);
      setShowAddModal(false);
      setConflictAlert(null);
    } catch (e: any) {
      setConflictAlert(e.message);
    }
  };

  const handleEditAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setFormData({
      memberId: appointment.memberId,
      appointmentDate: appointment.appointmentDate,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      status: appointment.status,
      type: appointment.type,
      notes: appointment.notes,
    });
    setShowAddModal(true);
  };

  const handleMarkLeave = (id: string) => {
    markLeave(id);
  };

  const handleMakeup = () => {
    if (!selectedAppointment) return;

    try {
      markMakeup(
        selectedAppointment.id,
        makeupData.newDate,
        makeupData.newStartTime,
        makeupData.newEndTime
      );
      setShowMakeupModal(false);
      setSelectedAppointment(null);
    } catch (e: any) {
      setConflictAlert(e.message);
    }
  };

  const handleDeleteAppointment = () => {
    if (selectedAppointment) {
      deleteAppointment(selectedAppointment.id);
      setShowDeleteConfirm(false);
      setSelectedAppointment(null);
    }
  };

  const handleOpenAddModal = (date?: Date) => {
    setSelectedAppointment(null);
    setFormData({
      memberId: '',
      appointmentDate: date ? formatDate(date) : formatDate(new Date()),
      startTime: '09:00',
      endTime: '10:00',
      status: 'scheduled',
      type: 'regular',
      notes: '',
    });
    setConflictAlert(null);
    setShowAddModal(true);
  };

  const getMemberName = (memberId: string) => {
    return members.find(m => m.id === memberId)?.name || '未知会员';
  };

  const getMemberAvatar = (memberId: string) => {
    return members.find(m => m.id === memberId)?.avatar || '';
  };

  const renderMonthView = () => (
    <div className="card overflow-hidden">
      <div className="grid grid-cols-7 border-b border-dark-700">
        {WEEK_DAYS.map((day, index) => (
          <div
            key={day}
            className={`p-3 text-center text-sm font-medium ${
              index >= 5 ? 'text-primary-400' : 'text-dark-400'
            }`}
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {calendarDays.map((day, dayIndex) => {
          const dayStr = formatDate(day);
          const dayAppointments = getDayAppointments(dayStr);
          const isCurrentMonth = day.getMonth() === currentDateObj.getMonth();

          return (
            <div
              key={dayIndex}
              className={`min-h-[120px] border-b border-r border-dark-800 p-2 cursor-pointer hover:bg-dark-800/50 transition-colors ${
                !isCurrentMonth ? 'bg-dark-900/50' : ''
              }`}
              onClick={() => handleOpenAddModal(day)}
            >
              <div
                className={`text-sm font-medium mb-2 ${
                  isToday(day)
                    ? 'bg-primary-500 text-white w-7 h-7 rounded-full flex items-center justify-center'
                    : isCurrentMonth
                    ? 'text-dark-200'
                    : 'text-dark-600'
                }`}
              >
                {day.getDate()}
              </div>
              <div className="space-y-1">
                {dayAppointments.slice(0, 3).map((apt) => (
                  <div
                    key={apt.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditAppointment(apt);
                    }}
                    className={`text-xs p-1.5 rounded-lg border truncate ${statusColors[apt.status]}`}
                  >
                    <span className="font-medium">{apt.startTime}</span> {getMemberName(apt.memberId)}
                  </div>
                ))}
                {dayAppointments.length > 3 && (
                  <div className="text-xs text-dark-500 pl-1">
                    +{dayAppointments.length - 3} 更多
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderWeekView = () => (
    <div className="card overflow-hidden">
      <div className="grid grid-cols-8 border-b border-dark-700">
        <div className="p-3 text-center text-sm font-medium text-dark-400 border-r border-dark-700">
          时间
        </div>
        {calendarDays.map((day, index) => (
          <div
            key={index}
            className={`p-3 text-center border-r border-dark-700 last:border-r-0 ${
              index >= 5 ? 'text-primary-400' : 'text-dark-400'
            }`}
          >
            <div className="text-xs mb-1">{WEEK_DAYS[index]}</div>
            <div
              className={`text-lg font-bold ${
                isToday(day) ? 'text-primary-500' : 'text-dark-200'
              }`}
            >
              {day.getDate()}
            </div>
          </div>
        ))}
      </div>
      <div className="relative" style={{ height: '600px', overflowY: 'auto' }}>
        {Array.from({ length: 14 }, (_, i) => i + 8).map((hour) => (
          <div key={hour} className="grid grid-cols-8 border-b border-dark-800">
            <div className="p-2 text-xs text-dark-500 text-center border-r border-dark-800 h-[60px]">
              {hour.toString().padStart(2, '0')}:00
            </div>
            {calendarDays.map((day, dayIndex) => {
              const dayStr = formatDate(day);
              const dayAppointments = getDayAppointments(dayStr).filter((apt) => {
                const aptStart = timeToMinutes(apt.startTime);
                const aptEnd = timeToMinutes(apt.endTime);
                const slotStart = hour * 60;
                const slotEnd = (hour + 1) * 60;
                return aptStart < slotEnd && aptEnd > slotStart;
              });

              return (
                <div
                  key={dayIndex}
                  className="relative h-[60px] border-r border-dark-800 last:border-r-0 cursor-pointer hover:bg-dark-800/30 transition-colors"
                  onClick={() => handleOpenAddModal(day)}
                >
                  {dayAppointments.map((apt) => {
                    const aptStart = timeToMinutes(apt.startTime);
                    const aptEnd = timeToMinutes(apt.endTime);
                    const slotStart = hour * 60;
                    const top = Math.max(0, aptStart - slotStart) / 60 * 100;
                    const height = (Math.min(slotStart + 60, aptEnd) - Math.max(slotStart, aptStart)) / 60 * 100;

                    return (
                      <div
                        key={apt.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditAppointment(apt);
                        }}
                        className={`absolute left-0.5 right-0.5 text-xs p-1 rounded border overflow-hidden ${statusColors[apt.status]}`}
                        style={{
                          top: `${top}%`,
                          height: `${height}%`,
                          minHeight: '20px',
                        }}
                      >
                        <div className="font-medium truncate">
                          {apt.startTime} {getMemberName(apt.memberId)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );

  const renderDayView = () => {
    const dayStr = formatDate(currentDateObj);
    const dayAppointments = getDayAppointments(dayStr);

    return (
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-dark-700">
          <h4 className="font-display text-lg">{formatDisplayDate(dayStr)}</h4>
          <p className="text-sm text-dark-400">共 {dayAppointments.length} 节课程</p>
        </div>
        <div className="relative" style={{ height: '600px', overflowY: 'auto' }}>
          {Array.from({ length: 14 }, (_, i) => i + 8).map((hour) => (
            <div key={hour} className="grid grid-cols-12 border-b border-dark-800">
              <div className="col-span-2 p-3 text-sm text-dark-500 text-center border-r border-dark-800 h-[80px]">
                {hour.toString().padStart(2, '0')}:00
              </div>
              <div
                className="col-span-10 relative h-[80px] cursor-pointer hover:bg-dark-800/30 transition-colors"
                onClick={() => handleOpenAddModal(currentDateObj)}
              >
                {dayAppointments
                  .filter((apt) => {
                    const aptStart = timeToMinutes(apt.startTime);
                    const aptEnd = timeToMinutes(apt.endTime);
                    const slotStart = hour * 60;
                    const slotEnd = (hour + 1) * 60;
                    return aptStart < slotEnd && aptEnd > slotStart;
                  })
                  .map((apt) => {
                    const aptStart = timeToMinutes(apt.startTime);
                    const aptEnd = timeToMinutes(apt.endTime);
                    const slotStart = hour * 60;
                    const top = Math.max(0, aptStart - slotStart) / 60 * 100;
                    const height = (Math.min(slotStart + 60, aptEnd) - Math.max(slotStart, aptStart)) / 60 * 100;

                    const member = members.find((m) => m.id === apt.memberId);

                    return (
                      <div
                        key={apt.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditAppointment(apt);
                        }}
                        className={`absolute left-2 right-2 p-3 rounded-xl border ${statusColors[apt.status]}`}
                        style={{
                          top: `${top}%`,
                          height: `${height}%`,
                          minHeight: '30px',
                        }}
                      >
                        <div className="flex items-center gap-3 h-full">
                          {member && (
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="w-10 h-10 rounded-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=F97316&color=fff`;
                              }}
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold flex items-center gap-2">
                              {apt.startTime} - {apt.endTime}
                              <span className="text-dark-400 font-normal">
                                {getMemberName(apt.memberId)}
                              </span>
                              {apt.type === 'makeup' && (
                                <span className="text-xs bg-info-500/20 text-info-500 px-2 py-0.5 rounded">
                                  补课
                                </span>
                              )}
                            </div>
                            {apt.notes && (
                              <p className="text-xs text-dark-400 truncate">{apt.notes}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const getHeaderTitle = () => {
    if (calendarView === 'month') {
      return currentDateObj.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' });
    } else if (calendarView === 'week') {
      const weekStart = getWeekStart(currentDateObj);
      const weekEnd = getWeekEnd(currentDateObj);
      return `${weekStart.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })} - ${weekEnd.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })}`;
    } else {
      return formatDisplayDate(currentDateObj);
    }
  };

  const todayAppointments = getDayAppointments(formatDate(new Date()));
  const upcomingAppointments = appointments
    .filter(
      (a) =>
        new Date(a.appointmentDate) >= new Date() &&
        a.status !== 'cancelled' &&
        a.status !== 'completed'
    )
    .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())
    .slice(0, 5);

  return (
    <div className="min-h-screen">
      <PageHeader
        title="预约日历"
        subtitle="管理会员课程预约"
        actions={
          <button
            onClick={() => handleOpenAddModal()}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            新增预约
          </button>
        }
      />

      <main className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrevPeriod}
                  className="p-2 rounded-lg hover:bg-dark-800 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleToday}
                  className="px-4 py-2 rounded-lg bg-dark-800 hover:bg-dark-700 transition-colors text-sm"
                >
                  今天
                </button>
                <button
                  onClick={handleNextPeriod}
                  className="p-2 rounded-lg hover:bg-dark-800 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <h2 className="font-display text-xl ml-4">{getHeaderTitle()}</h2>
              </div>

              <div className="flex gap-1 bg-dark-800 p-1 rounded-lg">
                {(['month', 'week', 'day'] as CalendarView[]).map((view) => (
                  <button
                    key={view}
                    onClick={() => setCalendarView(view)}
                    className={`px-4 py-2 rounded-md text-sm transition-colors ${
                      calendarView === view
                        ? 'bg-primary-500 text-white'
                        : 'text-dark-400 hover:text-dark-200'
                    }`}
                  >
                    {view === 'month' ? '月视图' : view === 'week' ? '周视图' : '日视图'}
                  </button>
                ))}
              </div>
            </div>

            {calendarView === 'month' && renderMonthView()}
            {calendarView === 'week' && renderWeekView()}
            {calendarView === 'day' && renderDayView()}
          </div>

          <div className="space-y-6">
            <div className="card p-5">
              <h4 className="font-display font-semibold mb-4">今日课程</h4>
              {todayAppointments.length > 0 ? (
                <div className="space-y-3">
                  {todayAppointments.map((apt) => {
                    const member = members.find((m) => m.id === apt.memberId);
                    return (
                      <div
                        key={apt.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-dark-800/50 hover:bg-dark-800 transition-colors cursor-pointer"
                        onClick={() => handleEditAppointment(apt)}
                      >
                        {member && (
                          <img
                            src={member.avatar}
                            alt={member.name}
                            className="w-10 h-10 rounded-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=F97316&color=fff`;
                            }}
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">
                            {getMemberName(apt.memberId)}
                          </div>
                          <div className="text-sm text-dark-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {apt.startTime} - {apt.endTime}
                          </div>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded-full border ${statusColors[apt.status]}`}
                        >
                          {statusLabels[apt.status]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-dark-500">
                  <CalendarIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>今日暂无课程</p>
                </div>
              )}
            </div>

            <div className="card p-5">
              <h4 className="font-display font-semibold mb-4">即将到来</h4>
              {upcomingAppointments.length > 0 ? (
                <div className="space-y-3">
                  {upcomingAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-dark-800/30 hover:bg-dark-800/50 transition-colors cursor-pointer"
                      onClick={() => handleEditAppointment(apt)}
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center text-primary-500 font-bold">
                        {new Date(apt.appointmentDate).getDate()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">
                          {getMemberName(apt.memberId)}
                        </div>
                        <div className="text-sm text-dark-400">
                          {formatDisplayDate(apt.appointmentDate)} · {apt.startTime}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-dark-500">
                  <p>暂无即将到来的预约</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setSelectedAppointment(null);
          setConflictAlert(null);
        }}
        title={selectedAppointment ? '编辑预约' : '新增预约'}
        size="md"
        footer={
          <>
            {selectedAppointment && (
              <div className="flex gap-2 mr-auto">
                {selectedAppointment.status === 'scheduled' && (
                  <>
                    <button
                      onClick={() => handleMarkLeave(selectedAppointment.id)}
                      className="btn-secondary flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      标记请假
                    </button>
                    <button
                      onClick={() => {
                        setShowMakeupModal(true);
                        setShowAddModal(false);
                      }}
                      className="btn-secondary flex items-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      安排补课
                    </button>
                  </>
                )}
                {selectedAppointment.status === 'scheduled' && (
                  <button
                    onClick={() => {
                      updateAppointment(selectedAppointment.id, { status: 'completed' });
                      setShowAddModal(false);
                      setSelectedAppointment(null);
                    }}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    完成课程
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowDeleteConfirm(true);
                    setShowAddModal(false);
                  }}
                  className="btn-danger flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
            <button
              onClick={() => {
                setShowAddModal(false);
                setSelectedAppointment(null);
              }}
              className="btn-secondary"
            >
              取消
            </button>
            <button
              onClick={selectedAppointment ? handleUpdateAppointment : handleAddAppointment}
              className="btn-primary"
            >
              {selectedAppointment ? '保存修改' : '确认预约'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {conflictAlert && (
            <div className="p-3 rounded-lg bg-danger-500/10 border border-danger-500/30 flex items-center gap-2 text-danger-500">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              {conflictAlert}
            </div>
          )}

          <div>
            <label className="input-label">选择会员</label>
            <select
              value={formData.memberId}
              onChange={(e) => handleInputChange('memberId', e.target.value)}
              className="input"
            >
              <option value="">请选择会员</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} (剩余 {member.remainingSessions} 课时)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="input-label">预约日期</label>
            <input
              type="date"
              value={formData.appointmentDate}
              onChange={(e) => handleInputChange('appointmentDate', e.target.value)}
              className="input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">开始时间</label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => handleInputChange('startTime', e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="input-label">结束时间</label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => handleInputChange('endTime', e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">课程类型</label>
              <select
                value={formData.type}
                onChange={(e) => handleInputChange('type', e.target.value)}
                className="input"
              >
                <option value="regular">常规课</option>
                <option value="makeup">补课</option>
              </select>
            </div>
            {selectedAppointment && (
              <div>
                <label className="input-label">状态</label>
                <select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="input"
                >
                  <option value="scheduled">已预约</option>
                  <option value="completed">已完成</option>
                  <option value="cancelled">已取消</option>
                  <option value="leave">请假</option>
                  <option value="rescheduled">已改期</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="input-label">备注</label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="input min-h-[80px] resize-none"
              placeholder="备注信息..."
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showMakeupModal}
        onClose={() => {
          setShowMakeupModal(false);
          setConflictAlert(null);
        }}
        title="安排补课"
        size="md"
        footer={
          <>
            <button
              onClick={() => {
                setShowMakeupModal(false);
                setSelectedAppointment(null);
              }}
              className="btn-secondary"
            >
              取消
            </button>
            <button onClick={handleMakeup} className="btn-primary">
              确认补课
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {conflictAlert && (
            <div className="p-3 rounded-lg bg-danger-500/10 border border-danger-500/30 flex items-center gap-2 text-danger-500">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              {conflictAlert}
            </div>
          )}

          {selectedAppointment && (
            <div className="p-4 rounded-xl bg-dark-800">
              <p className="text-sm text-dark-400 mb-1">原课程信息</p>
              <p className="font-medium">
                {getMemberName(selectedAppointment.memberId)} ·{' '}
                {formatDisplayDate(selectedAppointment.appointmentDate)} ·{' '}
                {selectedAppointment.startTime}-{selectedAppointment.endTime}
              </p>
            </div>
          )}

          <div>
            <label className="input-label">补课日期</label>
            <input
              type="date"
              value={makeupData.newDate}
              onChange={(e) =>
                setMakeupData((prev) => ({ ...prev, newDate: e.target.value }))
              }
              className="input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">开始时间</label>
              <input
                type="time"
                value={makeupData.newStartTime}
                onChange={(e) =>
                  setMakeupData((prev) => ({ ...prev, newStartTime: e.target.value }))
                }
                className="input"
              />
            </div>
            <div>
              <label className="input-label">结束时间</label>
              <input
                type="time"
                value={makeupData.newEndTime}
                onChange={(e) =>
                  setMakeupData((prev) => ({ ...prev, newEndTime: e.target.value }))
                }
                className="input"
              />
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="确认删除"
        size="sm"
        footer={
          <>
            <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleDeleteAppointment} className="btn-danger">
              确认删除
            </button>
          </>
        }
      >
        <p className="text-dark-300">确定要删除这条预约记录吗？此操作不可撤销。</p>
      </Modal>
    </div>
  );
}
