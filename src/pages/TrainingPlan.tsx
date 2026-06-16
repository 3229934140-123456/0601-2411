import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Copy, Save, ChevronLeft, ChevronRight, Trash2, GripVertical, Dumbbell } from 'lucide-react';
import { useMemberStore } from '../store/useMemberStore';
import { usePlanStore } from '../store/usePlanStore';
import PageHeader from '../components/Layout/PageHeader';
import Modal from '../components/ui/Modal';
import type { PlanExercise, PlanTemplate } from '../types';
import { WEEK_DAYS, formatDisplayDate, getWeekStart, getWeekEnd, formatDate, generateId } from '../utils/date';

const intensityLabels = {
  low: '低强度',
  medium: '中强度',
  high: '高强度'
};

const intensityColors = {
  low: 'bg-success-500/20 text-success-500 border-success-500/30',
  medium: 'bg-warning-500/20 text-warning-500 border-warning-500/30',
  high: 'bg-danger-500/20 text-danger-500 border-danger-500/30'
};

export default function TrainingPlan() {
  const { memberId } = useParams<{ memberId: string }>();
  const { members } = useMemberStore();
  const { plans, templates, getOrCreateCurrentWeekPlan, addExercise, updateExercise, deleteExercise, copyTemplateToPlan, savePlanAsTemplate } = usePlanStore();
  
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(0);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false);
  const [editingExercise, setEditingExercise] = useState<PlanExercise | null>(null);
  const [templateName, setTemplateName] = useState('');
  const [templateGoalType, setTemplateGoalType] = useState('');
  
  const [exerciseForm, setExerciseForm] = useState<Omit<PlanExercise, 'id'>>({
    name: '',
    dayOfWeek: 0,
    sets: 3,
    repsRange: '12-15',
    weight: 0,
    intensity: 'medium',
    orderIndex: 0,
    notes: ''
  });

  const member = members.find(m => m.id === memberId);
  
  const weekStart = getWeekStart();
  weekStart.setDate(weekStart.getDate() + currentWeekOffset * 7);
  const weekEnd = getWeekEnd(weekStart);
  
  const weekStartStr = formatDate(weekStart);
  const weekEndStr = formatDate(weekEnd);
  
  const currentPlan = plans.find(p => p.memberId === memberId && p.weekStart === weekStartStr) 
    || getOrCreateCurrentWeekPlan(memberId || '');

  const dayExercises = currentPlan.exercises
    .filter(e => e.dayOfWeek === selectedDay)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const handlePrevWeek = () => setCurrentWeekOffset(prev => prev - 1);
  const handleNextWeek = () => setCurrentWeekOffset(prev => prev + 1);

  const handleAddExercise = () => {
    setEditingExercise(null);
    setExerciseForm({
      name: '',
      dayOfWeek: selectedDay,
      sets: 3,
      repsRange: '12-15',
      weight: 0,
      intensity: 'medium',
      orderIndex: dayExercises.length,
      notes: ''
    });
    setShowExerciseModal(true);
  };

  const handleEditExercise = (exercise: PlanExercise) => {
    setEditingExercise(exercise);
    setExerciseForm({
      name: exercise.name,
      dayOfWeek: exercise.dayOfWeek,
      sets: exercise.sets,
      repsRange: exercise.repsRange,
      weight: exercise.weight,
      intensity: exercise.intensity,
      orderIndex: exercise.orderIndex,
      notes: exercise.notes
    });
    setShowExerciseModal(true);
  };

  const handleSaveExercise = () => {
    if (!exerciseForm.name.trim()) return;
    
    if (editingExercise) {
      updateExercise(currentPlan.id, editingExercise.id, exerciseForm);
    } else {
      addExercise(currentPlan.id, exerciseForm);
    }
    setShowExerciseModal(false);
  };

  const handleDeleteExercise = (id: string) => {
    deleteExercise(currentPlan.id, id);
  };

  const handleCopyTemplate = (templateId: string) => {
    copyTemplateToPlan(templateId, currentPlan.id);
    setShowTemplateModal(false);
  };

  const handleSaveAsTemplate = () => {
    if (!templateName.trim()) return;
    savePlanAsTemplate(currentPlan.id, templateName, templateGoalType);
    setShowSaveTemplateModal(false);
    setTemplateName('');
    setTemplateGoalType('');
  };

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
        title="训练计划"
        subtitle={`${member.name} · ${formatDisplayDate(weekStart)} - ${formatDisplayDate(weekEnd)}`}
        showBack
        backPath="/"
        actions={
          <>
            <button onClick={() => setShowTemplateModal(true)} className="btn-secondary flex items-center gap-2">
              <Copy className="w-4 h-4" />
              复制模板
            </button>
            <button onClick={() => setShowSaveTemplateModal(true)} className="btn-secondary flex items-center gap-2">
              <Save className="w-4 h-4" />
              保存为模板
            </button>
          </>
        }
      />

      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <button onClick={handlePrevWeek} className="p-2 rounded-lg hover:bg-dark-800 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-1 bg-dark-800/50 p-1 rounded-xl">
            {WEEK_DAYS.map((day, index) => (
              <button
                key={day}
                onClick={() => setSelectedDay(index)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  selectedDay === index
                    ? 'bg-primary-500 text-white'
                    : 'text-dark-400 hover:text-white hover:bg-dark-700'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
          <button onClick={handleNextWeek} className="p-2 rounded-lg hover:bg-dark-800 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-lg">
            {WEEK_DAYS[selectedDay]}训练
            <span className="text-sm text-dark-400 ml-2">
              ({dayExercises.length} 个动作)
            </span>
          </h3>
          <button onClick={handleAddExercise} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            添加动作
          </button>
        </div>

        {dayExercises.length === 0 ? (
          <div className="text-center py-16 card">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-700/50 flex items-center justify-center">
              <Dumbbell className="w-8 h-8 text-dark-500" />
            </div>
            <h3 className="text-lg font-medium mb-2">暂无训练动作</h3>
            <p className="text-dark-400 mb-4">点击上方按钮为{WEEK_DAYS[selectedDay]}添加训练动作</p>
            <button onClick={handleAddExercise} className="btn-primary">
              添加第一个动作
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {dayExercises.map((exercise, index) => (
              <div
                key={exercise.id}
                className="card p-4 flex items-center gap-4 group animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="text-dark-500 cursor-grab">
                  <GripVertical className="w-5 h-5" />
                </div>
                
                <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center text-primary-500 font-bold text-sm">
                  {index + 1}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <h4 className="font-semibold text-lg truncate">{exercise.name}</h4>
                    <span className={`badge border ${intensityColors[exercise.intensity]}`}>
                      {intensityLabels[exercise.intensity]}
                    </span>
                  </div>
                  {exercise.notes && (
                    <p className="text-sm text-dark-400 truncate">{exercise.notes}</p>
                  )}
                </div>
                
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-lg text-primary-500">{exercise.sets}</div>
                    <div className="text-xs text-dark-500">组数</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg text-success-500">{exercise.repsRange}</div>
                    <div className="text-xs text-dark-500">次数</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg text-warning-500">{exercise.weight > 0 ? exercise.weight : '-'}</div>
                    <div className="text-xs text-dark-500">重量(kg)</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEditExercise(exercise)}
                    className="p-2 rounded-lg hover:bg-dark-700 transition-colors"
                  >
                    <Plus className="w-4 h-4 text-dark-400 hover:text-primary-500 rotate-45" />
                  </button>
                  <button
                    onClick={() => handleDeleteExercise(exercise.id)}
                    className="p-2 rounded-lg hover:bg-dark-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-dark-400 hover:text-danger-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Modal
        isOpen={showExerciseModal}
        onClose={() => setShowExerciseModal(false)}
        title={editingExercise ? '编辑动作' : '添加训练动作'}
        size="lg"
        footer={
          <>
            <button onClick={() => setShowExerciseModal(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleSaveExercise} className="btn-primary">
              保存
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="input-label">动作名称 *</label>
            <input
              type="text"
              value={exerciseForm.name}
              onChange={(e) => setExerciseForm(prev => ({ ...prev, name: e.target.value }))}
              className="input"
              placeholder="如：平板卧推、深蹲等"
            />
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="input-label">组数</label>
              <input
                type="number"
                value={exerciseForm.sets}
                onChange={(e) => setExerciseForm(prev => ({ ...prev, sets: Number(e.target.value) }))}
                className="input"
                min="1"
                max="10"
              />
            </div>
            <div>
              <label className="input-label">次数范围</label>
              <input
                type="text"
                value={exerciseForm.repsRange}
                onChange={(e) => setExerciseForm(prev => ({ ...prev, repsRange: e.target.value }))}
                className="input"
                placeholder="如：8-12、15等"
              />
            </div>
            <div>
              <label className="input-label">重量 (kg)</label>
              <input
                type="number"
                value={exerciseForm.weight}
                onChange={(e) => setExerciseForm(prev => ({ ...prev, weight: Number(e.target.value) }))}
                className="input"
                min="0"
                step="0.5"
              />
            </div>
          </div>
          
          <div>
            <label className="input-label">强度级别</label>
            <select
              value={exerciseForm.intensity}
              onChange={(e) => setExerciseForm(prev => ({ ...prev, intensity: e.target.value as 'low' | 'medium' | 'high' }))}
              className="input"
            >
              <option value="low">低强度</option>
              <option value="medium">中强度</option>
              <option value="high">高强度</option>
            </select>
          </div>
          
          <div>
            <label className="input-label">动作要点/备注</label>
            <textarea
              value={exerciseForm.notes}
              onChange={(e) => setExerciseForm(prev => ({ ...prev, notes: e.target.value }))}
              className="input min-h-[80px] resize-none"
              placeholder="记录动作要点或注意事项"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        title="选择计划模板"
        size="lg"
      >
        <div className="space-y-3">
          {templates.map(template => (
            <div
              key={template.id}
              className="card p-4 cursor-pointer hover:border-primary-500/50 transition-all"
              onClick={() => handleCopyTemplate(template.id)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">{template.name}</h4>
                  <p className="text-sm text-dark-400">
                    {template.goalType} · {template.exercises.length} 个动作
                  </p>
                </div>
                <span className="badge badge-primary">{template.goalType}</span>
              </div>
            </div>
          ))}
          {templates.length === 0 && (
            <p className="text-center text-dark-400 py-8">暂无可用模板</p>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={showSaveTemplateModal}
        onClose={() => setShowSaveTemplateModal(false)}
        title="保存为模板"
        size="md"
        footer={
          <>
            <button onClick={() => setShowSaveTemplateModal(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleSaveAsTemplate} className="btn-primary">
              保存
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="input-label">模板名称 *</label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              className="input"
              placeholder="如：新手增肌计划"
            />
          </div>
          <div>
            <label className="input-label">目标类型</label>
            <input
              type="text"
              value={templateGoalType}
              onChange={(e) => setTemplateGoalType(e.target.value)}
              className="input"
              placeholder="如：增肌、减脂、力量等"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
