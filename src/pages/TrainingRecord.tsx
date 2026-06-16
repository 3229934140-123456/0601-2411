import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Check, X, ChevronLeft, ChevronRight, Image, Download, Camera } from 'lucide-react';
import { useMemberStore } from '../store/useMemberStore';
import { usePlanStore } from '../store/usePlanStore';
import { useRecordStore } from '../store/useRecordStore';
import PageHeader from '../components/Layout/PageHeader';
import Modal from '../components/ui/Modal';
import type { RecordSet } from '../types';
import { formatDate, formatDisplayDate, addDays, generateId } from '../utils/date';
import { exportTrainingRecordsExcel } from '../utils/export';

export default function TrainingRecord() {
  const { memberId } = useParams<{ memberId: string }>();
  const { members, updateMember } = useMemberStore();
  const { plans, getOrCreateCurrentWeekPlan } = usePlanStore();
  const { records, getMemberRecords, getOrCreateTodayRecord, updateRecord, addSet, updateSet } = useRecordStore();
  
  const [selectedDateOffset, setSelectedDateOffset] = useState(0);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<string | null>(null);

  const member = members.find(m => m.id === memberId);
  
  const today = new Date();
  today.setDate(today.getDate() + selectedDateOffset);
  const todayStr = formatDate(today);
  
  const weekStart = formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay() + 1));
  const currentPlan = plans.find(p => p.memberId === memberId && p.weekStart === weekStart) 
    || getOrCreateCurrentWeekPlan(memberId || '');
  
  const todayExercises = currentPlan.exercises.filter(
    e => e.dayOfWeek === (today.getDay() === 0 ? 6 : today.getDay() - 1)
  );

  const memberRecords = getMemberRecords(memberId || '');
  const todayRecord = getOrCreateTodayRecord(memberId || '', currentPlan.id, todayStr);

  const handlePrevDay = () => setSelectedDateOffset(prev => prev - 1);
  const handleNextDay = () => setSelectedDateOffset(prev => prev + 1);

  const handleSetChange = (setId: string, field: keyof RecordSet, value: any) => {
    updateSet(todayRecord.id, setId, { [field]: value });
  };

  const handleAutoGenerateSets = () => {
    todayExercises.forEach(exercise => {
      for (let i = 1; i <= exercise.sets; i++) {
        const existing = todayRecord.sets.find(
          s => s.exerciseName === exercise.name && s.setNumber === i
        );
        if (!existing) {
          addSet(todayRecord.id, {
            exerciseName: exercise.name,
            setNumber: i,
            actualWeight: exercise.weight,
            actualReps: parseInt(exercise.repsRange.split('-')[0]) || 10,
            rpe: 7,
            completed: false
          });
        }
      }
    });
  };

  const handleOverallRpeChange = (rpe: number) => {
    updateRecord(todayRecord.id, { rpe });
  };

  const handleNotesChange = (notes: string) => {
    updateRecord(todayRecord.id, { notes });
  };

  const handleAddPhoto = () => {
    if (newPhotoUrl.trim()) {
      const photos = [...(todayRecord.photos || []), newPhotoUrl.trim()];
      updateRecord(todayRecord.id, { photos });
      setNewPhotoUrl('');
      setShowPhotoModal(false);
    }
  };

  const handleRemovePhoto = (index: number) => {
    const photos = todayRecord.photos.filter((_, i) => i !== index);
    updateRecord(todayRecord.id, { photos });
  };

  const handleExport = () => {
    if (member) {
      exportTrainingRecordsExcel(memberRecords, member.name);
    }
  };

  const handleMarkComplete = () => {
    if (member && member.remainingSessions > 0) {
      updateRecord(todayRecord.id, { rpe: todayRecord.rpe || 7 });
    }
  };

  const exercisesByGroup = todayRecord.sets.reduce((acc, set) => {
    if (!acc[set.exerciseName]) {
      acc[set.exerciseName] = [];
    }
    acc[set.exerciseName].push(set);
    return acc;
  }, {} as Record<string, RecordSet[]>);

  if (!member) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-dark-400">会员不存在</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <PageHeader
        title="课后记录"
        subtitle={`${member.name} · ${formatDisplayDate(today)}`}
        showBack
        backPath="/"
        actions={
          <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" />
            导出记录
          </button>
        }
      />

      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <button onClick={handlePrevDay} className="p-2 rounded-lg hover:bg-dark-800 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="flex gap-2 overflow-x-auto pb-2">
            {Array.from({ length: 7 }, (_, i) => {
              const d = addDays(new Date(), i - 3);
              const isSelected = i === 3;
              const hasRecord = memberRecords.some(r => r.trainingDate === formatDate(d));
              return (
                <button
                  key={i}
                  onClick={() => setSelectedDateOffset(i - 3)}
                  className={`flex flex-col items-center px-4 py-2 rounded-xl transition-all min-w-[70px] ${
                    isSelected
                      ? 'bg-primary-500 text-white'
                      : hasRecord
                      ? 'bg-dark-800 text-dark-200 hover:bg-dark-700'
                      : 'text-dark-400 hover:bg-dark-800'
                  }`}
                >
                  <span className="text-xs opacity-70">
                    {['日', '一', '二', '三', '四', '五', '六'][d.getDay()]}
                  </span>
                  <span className="font-bold">{d.getDate()}</span>
                  {hasRecord && <span className="w-1.5 h-1.5 rounded-full bg-success-500 mt-1" />}
                </button>
              );
            })}
          </div>
          
          <button onClick={handleNextDay} className="p-2 rounded-lg hover:bg-dark-800 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {todayExercises.length > 0 && todayRecord.sets.length === 0 && (
              <div className="card p-6 text-center">
                <p className="text-dark-300 mb-4">今日有 {todayExercises.length} 个训练动作</p>
                <button onClick={handleAutoGenerateSets} className="btn-primary">
                  一键生成训练记录
                </button>
              </div>
            )}

            {Object.entries(exercisesByGroup).map(([exerciseName, sets], exerciseIndex) => {
              const planExercise = todayExercises.find(e => e.name === exerciseName);
              return (
                <div key={exerciseName} className="card animate-slide-up" style={{ animationDelay: `${exerciseIndex * 100}ms` }}>
                  <div className="p-4 border-b border-dark-700">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-lg">{exerciseName}</h4>
                      {planExercise && (
                        <div className="flex items-center gap-4 text-sm text-dark-400">
                          <span>计划: {planExercise.sets}组 × {planExercise.repsRange}次</span>
                          {planExercise.weight > 0 && <span>重量: {planExercise.weight}kg</span>}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="grid grid-cols-12 gap-2 text-xs text-dark-400 mb-2 px-2">
                      <div className="col-span-2 text-center">组</div>
                      <div className="col-span-3 text-center">重量(kg)</div>
                      <div className="col-span-3 text-center">次数</div>
                      <div className="col-span-3 text-center">RPE</div>
                      <div className="col-span-1 text-center">完成</div>
                    </div>
                    
                    {sets
                      .sort((a, b) => a.setNumber - b.setNumber)
                      .map((set) => (
                        <div
                          key={set.id}
                          className={`grid grid-cols-12 gap-2 items-center p-2 rounded-lg transition-colors ${
                            set.completed ? 'bg-success-500/10' : 'bg-dark-900/50'
                          }`}
                        >
                          <div className="col-span-2 text-center">
                            <span className={`font-bold ${set.completed ? 'text-success-500' : ''}`}>
                              {set.setNumber}
                            </span>
                          </div>
                          <div className="col-span-3">
                            <input
                              type="number"
                              value={set.actualWeight}
                              onChange={(e) => handleSetChange(set.id, 'actualWeight', Number(e.target.value))}
                              className="input text-center py-1 h-9"
                              min="0"
                              step="0.5"
                            />
                          </div>
                          <div className="col-span-3">
                            <input
                              type="number"
                              value={set.actualReps}
                              onChange={(e) => handleSetChange(set.id, 'actualReps', Number(e.target.value))}
                              className="input text-center py-1 h-9"
                              min="1"
                            />
                          </div>
                          <div className="col-span-3">
                            <select
                              value={set.rpe}
                              onChange={(e) => handleSetChange(set.id, 'rpe', Number(e.target.value))}
                              className="input text-center py-1 h-9"
                            >
                              {[5, 6, 7, 8, 9, 10].map(rpe => (
                                <option key={rpe} value={rpe}>{rpe}</option>
                              ))}
                            </select>
                          </div>
                          <div className="col-span-1 text-center">
                            <button
                              onClick={() => handleSetChange(set.id, 'completed', !set.completed)}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                                set.completed
                                  ? 'bg-success-500 text-white'
                                  : 'bg-dark-800 text-dark-500 hover:bg-dark-700'
                              }`}
                            >
                              {set.completed && <Check className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-6">
            <div className="card p-5">
              <h4 className="font-display font-semibold mb-4">训练概览</h4>
              
              <div className="space-y-4">
                <div>
                  <label className="input-label">整体主观疲劳度 (RPE)</label>
                  <div className="flex gap-2">
                    {[5, 6, 7, 8, 9, 10].map(rpe => (
                      <button
                        key={rpe}
                        onClick={() => handleOverallRpeChange(rpe)}
                        className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                          todayRecord.rpe === rpe
                            ? 'bg-primary-500 text-white'
                            : 'bg-dark-800 text-dark-400 hover:bg-dark-700'
                        }`}
                      >
                        {rpe}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-dark-500 mt-1">
                    {todayRecord.rpe === 5 && '很轻松'}
                    {todayRecord.rpe === 6 && '轻松'}
                    {todayRecord.rpe === 7 && '中等'}
                    {todayRecord.rpe === 8 && '较困难'}
                    {todayRecord.rpe === 9 && '困难'}
                    {todayRecord.rpe === 10 && '极限'}
                  </p>
                </div>

                <div>
                  <label className="input-label">训练备注</label>
                  <textarea
                    value={todayRecord.notes}
                    onChange={(e) => handleNotesChange(e.target.value)}
                    className="input min-h-[100px] resize-none"
                    placeholder="记录今日训练感受、身体状态等..."
                  />
                </div>

                <button onClick={handleMarkComplete} className="btn-primary w-full">
                  完成训练打卡
                </button>
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-display font-semibold">动作照片</h4>
                <button
                  onClick={() => setShowPhotoModal(true)}
                  className="p-2 rounded-lg hover:bg-dark-700 transition-colors"
                >
                  <Camera className="w-5 h-5 text-primary-500" />
                </button>
              </div>
              
              {todayRecord.photos && todayRecord.photos.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {todayRecord.photos.map((photo, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={photo}
                        alt={`训练照片 ${index + 1}`}
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                      <button
                        onClick={() => handleRemovePhoto(index)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-dark-900/80 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3 text-danger-500" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-dark-700 rounded-lg">
                  <Image className="w-8 h-8 text-dark-500 mx-auto mb-2" />
                  <p className="text-sm text-dark-500">暂无照片</p>
                </div>
              )}
            </div>

            <div className="card p-5">
              <h4 className="font-display font-semibold mb-4">最近训练</h4>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {memberRecords.slice(0, 5).map(record => (
                  <div
                    key={record.id}
                    onClick={() => setSelectedDateOffset(
                      Math.floor((new Date(record.trainingDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                    )}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedRecord === record.id
                        ? 'bg-primary-500/20 border border-primary-500/30'
                        : 'bg-dark-800/50 hover:bg-dark-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{formatDisplayDate(record.trainingDate)}</span>
                      {record.rpe > 0 && <span className="badge badge-warning">RPE {record.rpe}</span>}
                    </div>
                    <p className="text-sm text-dark-400 truncate">
                      {record.sets.filter(s => s.completed).length}/{record.sets.length} 组完成
                    </p>
                  </div>
                ))}
                {memberRecords.length === 0 && (
                  <p className="text-center text-dark-500 py-4">暂无训练记录</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Modal
        isOpen={showPhotoModal}
        onClose={() => setShowPhotoModal(false)}
        title="添加训练照片"
        size="md"
        footer={
          <>
            <button onClick={() => setShowPhotoModal(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleAddPhoto} className="btn-primary">
              添加
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="input-label">照片URL</label>
            <input
              type="url"
              value={newPhotoUrl}
              onChange={(e) => setNewPhotoUrl(e.target.value)}
              className="input"
              placeholder="输入照片链接地址"
            />
          </div>
          {newPhotoUrl && (
            <div>
              <label className="input-label">预览</label>
              <img
                src={newPhotoUrl}
                alt="预览"
                className="w-full h-48 object-cover rounded-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
