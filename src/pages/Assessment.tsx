import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Trash2, AlertCircle, TrendingUp, TrendingDown, Minus, Download, Calendar } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useMemberStore } from '../store/useMemberStore';
import { useAssessmentStore } from '../store/useAssessmentStore';
import { useRecordStore } from '../store/useRecordStore';
import PageHeader from '../components/Layout/PageHeader';
import Modal from '../components/ui/Modal';
import type { Assessment } from '../types';
import { formatDate, formatDisplayDate, generateId } from '../utils/date';
import { exportMemberSummaryPDF } from '../utils/export';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Assessment() {
  const { memberId } = useParams<{ memberId: string }>();
  const { members } = useMemberStore();
  const { assessments, addAssessment, deleteAssessment, getMemberAssessments, getLatestAssessment } = useAssessmentStore();
  const { getMemberRecords } = useRecordStore();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [formData, setFormData] = useState<Partial<Assessment>>({
    assessmentDate: formatDate(new Date()),
    weight: 0,
    bodyFat: 0,
    muscleMass: 0,
    bmi: 0,
    chest: 0,
    waist: 0,
    hips: 0,
    leftArm: 0,
    rightArm: 0,
    leftThigh: 0,
    rightThigh: 0,
    notes: '',
    nextReminder: formatDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
  });

  const member = members.find(m => m.id === memberId);
  const memberAssessments = getMemberAssessments(memberId || '');
  const latestAssessment = getLatestAssessment(memberId || '');
  const previousAssessment = memberAssessments.length > 1 ? memberAssessments[1] : null;

  const chartData = useMemo(() => {
    const sortedAssessments = [...memberAssessments].reverse();
    const labels = sortedAssessments.map(a => formatDisplayDate(a.assessmentDate));
    
    return {
      labels,
      datasets: [
        {
          label: '体重 (kg)',
          data: sortedAssessments.map(a => a.weight),
          borderColor: '#F97316',
          backgroundColor: 'rgba(249, 115, 22, 0.1)',
          fill: true,
          tension: 0.4,
          yAxisID: 'y',
        },
        {
          label: '体脂率 (%)',
          data: sortedAssessments.map(a => a.bodyFat),
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
          yAxisID: 'y1',
        },
        {
          label: '肌肉量 (kg)',
          data: sortedAssessments.map(a => a.muscleMass),
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
          yAxisID: 'y',
        },
      ],
    };
  }, [memberAssessments]);

  const chartOptions = {
    responsive: true,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#94A3B8',
          font: {
            family: 'Inter',
          },
        },
      },
      tooltip: {
        backgroundColor: '#1E293B',
        titleColor: '#F1F5F9',
        bodyColor: '#CBD5E1',
        borderColor: '#334155',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(51, 65, 85, 0.5)',
        },
        ticks: {
          color: '#94A3B8',
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        grid: {
          color: 'rgba(51, 65, 85, 0.5)',
        },
        ticks: {
          color: '#94A3B8',
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: '#94A3B8',
        },
      },
    },
  };

  const bodyChartData = useMemo(() => {
    const sortedAssessments = [...memberAssessments].reverse();
    const labels = sortedAssessments.map(a => formatDisplayDate(a.assessmentDate));
    
    return {
      labels,
      datasets: [
        {
          label: '胸围 (cm)',
          data: sortedAssessments.map(a => a.chest),
          borderColor: '#F97316',
          backgroundColor: 'rgba(249, 115, 22, 0.1)',
          fill: true,
          tension: 0.4,
        },
        {
          label: '腰围 (cm)',
          data: sortedAssessments.map(a => a.waist),
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          fill: true,
          tension: 0.4,
        },
        {
          label: '臀围 (cm)',
          data: sortedAssessments.map(a => a.hips),
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
        },
      ],
    };
  }, [memberAssessments]);

  const bodyChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#94A3B8',
          font: {
            family: 'Inter',
          },
        },
      },
      tooltip: {
        backgroundColor: '#1E293B',
        titleColor: '#F1F5F9',
        bodyColor: '#CBD5E1',
        borderColor: '#334155',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(51, 65, 85, 0.5)',
        },
        ticks: {
          color: '#94A3B8',
        },
      },
      y: {
        grid: {
          color: 'rgba(51, 65, 85, 0.5)',
        },
        ticks: {
          color: '#94A3B8',
        },
      },
    },
  };

  const calculateDiff = (current: number, previous: number | undefined) => {
    if (!previous) return { value: 0, trend: 'neutral' };
    const diff = current - previous;
    return {
      value: Number(diff.toFixed(1)),
      trend: diff > 0 ? 'up' : diff < 0 ? 'down' : 'neutral',
    };
  };

  const handleInputChange = (field: keyof Assessment, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCalculateBMI = () => {
    if (member && formData.weight && member.height) {
      const heightInM = member.height / 100;
      const bmi = formData.weight / (heightInM * heightInM);
      setFormData(prev => ({ ...prev, bmi: Number(bmi.toFixed(1)) }));
    }
  };

  const handleAddAssessment = () => {
    if (memberId && formData.weight && formData.assessmentDate) {
      addAssessment({
        memberId,
        assessmentDate: formData.assessmentDate,
        weight: formData.weight || 0,
        bodyFat: formData.bodyFat || 0,
        muscleMass: formData.muscleMass || 0,
        bmi: formData.bmi || 0,
        chest: formData.chest || 0,
        waist: formData.waist || 0,
        hips: formData.hips || 0,
        leftArm: formData.leftArm || 0,
        rightArm: formData.rightArm || 0,
        leftThigh: formData.leftThigh || 0,
        rightThigh: formData.rightThigh || 0,
        notes: formData.notes || '',
        nextReminder: formData.nextReminder || '',
      });
      setShowAddModal(false);
      setFormData({
        assessmentDate: formatDate(new Date()),
        weight: 0,
        bodyFat: 0,
        muscleMass: 0,
        bmi: 0,
        chest: 0,
        waist: 0,
        hips: 0,
        leftArm: 0,
        rightArm: 0,
        leftThigh: 0,
        rightThigh: 0,
        notes: '',
        nextReminder: formatDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
      });
    }
  };

  const handleDeleteAssessment = () => {
    if (selectedAssessmentId) {
      deleteAssessment(selectedAssessmentId);
      setShowDeleteConfirm(false);
      setSelectedAssessmentId(null);
    }
  };

  const handleExportPDF = () => {
    if (member) {
      const records = getMemberRecords(memberId || '');
      exportMemberSummaryPDF(member, records, memberAssessments);
    }
  };

  const TrendIcon = ({ trend }: { trend: string }) => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-danger-500" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-success-500" />;
    return <Minus className="w-4 h-4 text-dark-400" />;
  };

  const reminderDate = latestAssessment?.nextReminder;
  const isReminderSoon = reminderDate && new Date(reminderDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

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
        title="体测对比"
        subtitle={`${member.name} · 体测数据追踪`}
        showBack
        backPath="/"
        actions={
          <div className="flex gap-3">
            <button onClick={handleExportPDF} className="btn-secondary flex items-center gap-2">
              <Download className="w-4 h-4" />
              导出摘要
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              新增体测
            </button>
          </div>
        }
      />

      <main className="p-6">
        {isReminderSoon && (
          <div className="mb-6 p-4 rounded-xl bg-warning-500/10 border border-warning-500/30 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-warning-500 flex-shrink-0" />
            <div>
              <p className="font-medium text-warning-500">复测提醒</p>
              <p className="text-sm text-dark-300">
                下次体测时间：{formatDisplayDate(reminderDate!)}，请及时安排复测
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="card p-4">
            <div className="text-sm text-dark-400 mb-1">体重</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{latestAssessment?.weight || 0}</span>
              <span className="text-sm text-dark-400">kg</span>
              {latestAssessment && (
                <TrendIcon trend={calculateDiff(latestAssessment.weight, previousAssessment?.weight).trend} />
              )}
            </div>
            {latestAssessment && previousAssessment && (
              <div className="text-xs mt-1 text-dark-500">
                较上次 {calculateDiff(latestAssessment.weight, previousAssessment.weight).value > 0 ? '+' : ''}
                {calculateDiff(latestAssessment.weight, previousAssessment.weight).value} kg
              </div>
            )}
          </div>

          <div className="card p-4">
            <div className="text-sm text-dark-400 mb-1">体脂率</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{latestAssessment?.bodyFat || 0}</span>
              <span className="text-sm text-dark-400">%</span>
              {latestAssessment && (
                <TrendIcon trend={calculateDiff(latestAssessment.bodyFat, previousAssessment?.bodyFat).trend} />
              )}
            </div>
            {latestAssessment && previousAssessment && (
              <div className="text-xs mt-1 text-dark-500">
                较上次 {calculateDiff(latestAssessment.bodyFat, previousAssessment.bodyFat).value > 0 ? '+' : ''}
                {calculateDiff(latestAssessment.bodyFat, previousAssessment.bodyFat).value}%
              </div>
            )}
          </div>

          <div className="card p-4">
            <div className="text-sm text-dark-400 mb-1">肌肉量</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{latestAssessment?.muscleMass || 0}</span>
              <span className="text-sm text-dark-400">kg</span>
              {latestAssessment && (
                <TrendIcon trend={calculateDiff(latestAssessment.muscleMass, previousAssessment?.muscleMass).trend} />
              )}
            </div>
            {latestAssessment && previousAssessment && (
              <div className="text-xs mt-1 text-dark-500">
                较上次 {calculateDiff(latestAssessment.muscleMass, previousAssessment.muscleMass).value > 0 ? '+' : ''}
                {calculateDiff(latestAssessment.muscleMass, previousAssessment.muscleMass).value} kg
              </div>
            )}
          </div>

          <div className="card p-4">
            <div className="text-sm text-dark-400 mb-1">BMI</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{latestAssessment?.bmi || 0}</span>
              {latestAssessment && (
                <TrendIcon trend={calculateDiff(latestAssessment.bmi, previousAssessment?.bmi).trend} />
              )}
            </div>
            {latestAssessment && (
              <div className="text-xs mt-1 text-dark-500">
                {latestAssessment.bmi < 18.5 && '偏瘦'}
                {latestAssessment.bmi >= 18.5 && latestAssessment.bmi < 24 && '正常'}
                {latestAssessment.bmi >= 24 && latestAssessment.bmi < 28 && '超重'}
                {latestAssessment.bmi >= 28 && '肥胖'}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="card p-5">
            <h4 className="font-display font-semibold mb-4">体重 · 体脂 · 肌肉量趋势</h4>
            {memberAssessments.length >= 2 ? (
              <div className="h-[300px]">
                <Line data={chartData} options={chartOptions} />
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-dark-500">
                需要至少2次体测记录才能生成趋势图
              </div>
            )}
          </div>

          <div className="card p-5">
            <h4 className="font-display font-semibold mb-4">围度变化趋势</h4>
            {memberAssessments.length >= 2 ? (
              <div className="h-[300px]">
                <Line data={bodyChartData} options={bodyChartOptions} />
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-dark-500">
                需要至少2次体测记录才能生成趋势图
              </div>
            )}
          </div>
        </div>

        {latestAssessment && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="card p-5">
              <h4 className="font-display font-semibold mb-4">上肢体测数据</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-dark-400">左臂围</span>
                  <span className="font-semibold">{latestAssessment.leftArm} cm</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-dark-400">右臂围</span>
                  <span className="font-semibold">{latestAssessment.rightArm} cm</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-dark-400">胸围</span>
                  <span className="font-semibold">{latestAssessment.chest} cm</span>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <h4 className="font-display font-semibold mb-4">下肢体测数据</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-dark-400">左腿围</span>
                  <span className="font-semibold">{latestAssessment.leftThigh} cm</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-dark-400">右腿围</span>
                  <span className="font-semibold">{latestAssessment.rightThigh} cm</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-dark-400">臀围</span>
                  <span className="font-semibold">{latestAssessment.hips} cm</span>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <h4 className="font-display font-semibold mb-4">核心体测数据</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-dark-400">腰围</span>
                  <span className="font-semibold">{latestAssessment.waist} cm</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-dark-400">腰臀比</span>
                  <span className="font-semibold">
                    {latestAssessment.hips > 0 ? (latestAssessment.waist / latestAssessment.hips).toFixed(2) : '-'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-dark-400">下次复测</span>
                  <span className={`font-semibold ${isReminderSoon ? 'text-warning-500' : ''}`}>
                    {formatDisplayDate(latestAssessment.nextReminder)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="card p-5">
          <h4 className="font-display font-semibold mb-4">历史体测记录</h4>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-400">日期</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-400">体重(kg)</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-400">体脂(%)</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-400">肌肉(kg)</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-400">BMI</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-400">腰围(cm)</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-400">操作</th>
                </tr>
              </thead>
              <tbody>
                {memberAssessments.map((assessment, index) => (
                  <tr key={assessment.id} className="border-b border-dark-800 hover:bg-dark-800/50">
                    <td className="py-3 px-4">{formatDisplayDate(assessment.assessmentDate)}</td>
                    <td className="py-3 px-4">{assessment.weight}</td>
                    <td className="py-3 px-4">{assessment.bodyFat}</td>
                    <td className="py-3 px-4">{assessment.muscleMass}</td>
                    <td className="py-3 px-4">{assessment.bmi}</td>
                    <td className="py-3 px-4">{assessment.waist}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => {
                          setSelectedAssessmentId(assessment.id);
                          setShowDeleteConfirm(true);
                        }}
                        className="p-2 text-dark-400 hover:text-danger-500 hover:bg-danger-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {memberAssessments.length === 0 && (
            <div className="text-center py-8 text-dark-500">
              暂无体测记录，点击"新增体测"开始记录
            </div>
          )}
        </div>
      </main>

      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="新增体测记录"
        size="xl"
        footer={
          <>
            <button onClick={() => setShowAddModal(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleAddAssessment} className="btn-primary">
              保存
            </button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">体测日期</label>
              <input
                type="date"
                value={formData.assessmentDate}
                onChange={(e) => handleInputChange('assessmentDate', e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="input-label">下次复测提醒</label>
              <input
                type="date"
                value={formData.nextReminder}
                onChange={(e) => handleInputChange('nextReminder', e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="input-label">体重 (kg)</label>
              <input
                type="number"
                value={formData.weight}
                onChange={(e) => handleInputChange('weight', Number(e.target.value))}
                onBlur={handleCalculateBMI}
                className="input"
                step="0.1"
              />
            </div>
            <div>
              <label className="input-label">体脂率 (%)</label>
              <input
                type="number"
                value={formData.bodyFat}
                onChange={(e) => handleInputChange('bodyFat', Number(e.target.value))}
                className="input"
                step="0.1"
              />
            </div>
            <div>
              <label className="input-label">肌肉量 (kg)</label>
              <input
                type="number"
                value={formData.muscleMass}
                onChange={(e) => handleInputChange('muscleMass', Number(e.target.value))}
                className="input"
                step="0.1"
              />
            </div>
            <div>
              <label className="input-label">BMI (自动计算)</label>
              <input
                type="number"
                value={formData.bmi}
                onChange={(e) => handleInputChange('bmi', Number(e.target.value))}
                className="input bg-dark-800"
                readOnly
              />
            </div>
          </div>

          <div>
            <h5 className="text-sm font-medium text-dark-300 mb-3">围度数据 (cm)</h5>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="input-label">胸围</label>
                <input
                  type="number"
                  value={formData.chest}
                  onChange={(e) => handleInputChange('chest', Number(e.target.value))}
                  className="input"
                  step="0.1"
                />
              </div>
              <div>
                <label className="input-label">腰围</label>
                <input
                  type="number"
                  value={formData.waist}
                  onChange={(e) => handleInputChange('waist', Number(e.target.value))}
                  className="input"
                  step="0.1"
                />
              </div>
              <div>
                <label className="input-label">臀围</label>
                <input
                  type="number"
                  value={formData.hips}
                  onChange={(e) => handleInputChange('hips', Number(e.target.value))}
                  className="input"
                  step="0.1"
                />
              </div>
              <div>
                <label className="input-label">左臂围</label>
                <input
                  type="number"
                  value={formData.leftArm}
                  onChange={(e) => handleInputChange('leftArm', Number(e.target.value))}
                  className="input"
                  step="0.1"
                />
              </div>
              <div>
                <label className="input-label">右臂围</label>
                <input
                  type="number"
                  value={formData.rightArm}
                  onChange={(e) => handleInputChange('rightArm', Number(e.target.value))}
                  className="input"
                  step="0.1"
                />
              </div>
              <div>
                <label className="input-label">左腿围</label>
                <input
                  type="number"
                  value={formData.leftThigh}
                  onChange={(e) => handleInputChange('leftThigh', Number(e.target.value))}
                  className="input"
                  step="0.1"
                />
              </div>
              <div>
                <label className="input-label">右腿围</label>
                <input
                  type="number"
                  value={formData.rightThigh}
                  onChange={(e) => handleInputChange('rightThigh', Number(e.target.value))}
                  className="input"
                  step="0.1"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="input-label">备注</label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="input min-h-[80px] resize-none"
              placeholder="记录本次体测的备注信息..."
            />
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
            <button onClick={handleDeleteAssessment} className="btn-danger">
              确认删除
            </button>
          </>
        }
      >
        <p className="text-dark-300">确定要删除这条体测记录吗？此操作不可撤销。</p>
      </Modal>
    </div>
  );
}
