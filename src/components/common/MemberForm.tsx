import { useState, useEffect } from 'react';
import type { Member } from '../../types';
import { formatDate } from '../../utils/date';

interface MemberFormProps {
  member?: Member | null;
  onSubmit: (data: Omit<Member, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

const defaultFormData: Omit<Member, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  phone: '',
  gender: 'male',
  birthDate: formatDate(new Date()),
  height: 170,
  avatar: '',
  goal: '',
  level: 'beginner',
  forbiddenExercises: '',
  remainingSessions: 0,
  joinDate: formatDate(new Date()),
  notes: ''
};

export default function MemberForm({ member, onSubmit, onCancel }: MemberFormProps) {
  const [formData, setFormData] = useState(defaultFormData);

  useEffect(() => {
    if (member) {
      setFormData({
        name: member.name,
        phone: member.phone,
        gender: member.gender,
        birthDate: member.birthDate,
        height: member.height,
        avatar: member.avatar,
        goal: member.goal,
        level: member.level,
        forbiddenExercises: member.forbiddenExercises,
        remainingSessions: member.remainingSessions,
        joinDate: member.joinDate,
        notes: member.notes
      });
    }
  }, [member]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="input-label">姓名 *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="input"
            required
            placeholder="请输入会员姓名"
          />
        </div>
        <div>
          <label className="input-label">电话 *</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="input"
            required
            placeholder="请输入联系电话"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="input-label">性别</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="input"
          >
            <option value="male">男</option>
            <option value="female">女</option>
          </select>
        </div>
        <div>
          <label className="input-label">出生日期</label>
          <input
            type="date"
            name="birthDate"
            value={formData.birthDate}
            onChange={handleChange}
            className="input"
          />
        </div>
        <div>
          <label className="input-label">身高 (cm)</label>
          <input
            type="number"
            name="height"
            value={formData.height}
            onChange={handleChange}
            className="input"
            min="100"
            max="250"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="input-label">训练目标</label>
          <input
            type="text"
            name="goal"
            value={formData.goal}
            onChange={handleChange}
            className="input"
            placeholder="如：增肌、减脂、塑形等"
          />
        </div>
        <div>
          <label className="input-label">训练水平</label>
          <select
            name="level"
            value={formData.level}
            onChange={handleChange}
            className="input"
          >
            <option value="beginner">初级</option>
            <option value="intermediate">中级</option>
            <option value="advanced">高级</option>
          </select>
        </div>
      </div>

      <div>
        <label className="input-label">禁忌动作</label>
        <input
          type="text"
          name="forbiddenExercises"
          value={formData.forbiddenExercises}
          onChange={handleChange}
          className="input"
          placeholder="如有旧伤或禁忌动作请在此说明"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="input-label">剩余课时</label>
          <input
            type="number"
            name="remainingSessions"
            value={formData.remainingSessions}
            onChange={handleChange}
            className="input"
            min="0"
          />
        </div>
        <div>
          <label className="input-label">入会日期</label>
          <input
            type="date"
            name="joinDate"
            value={formData.joinDate}
            onChange={handleChange}
            className="input"
          />
        </div>
      </div>

      <div>
        <label className="input-label">头像URL (可选)</label>
        <input
          type="url"
          name="avatar"
          value={formData.avatar}
          onChange={handleChange}
          className="input"
          placeholder="输入头像图片链接"
        />
      </div>

      <div>
        <label className="input-label">备注</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          className="input min-h-[80px] resize-none"
          placeholder="其他需要记录的信息"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <button type="button" onClick={onCancel} className="btn-secondary">
          取消
        </button>
        <button type="submit" className="btn-primary">
          {member ? '保存修改' : '创建会员'}
        </button>
      </div>
    </form>
  );
}
