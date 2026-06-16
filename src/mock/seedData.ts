import type { Member, TrainingPlan, TrainingRecord, Assessment, Appointment, PlanTemplate } from '../types';
import { generateId, getWeekStart, getWeekEnd, formatDate, addDays } from '../utils/date';

const avatarBaseUrl = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image';

function getAvatar(prompt: string): string {
  return `${avatarBaseUrl}?prompt=${encodeURIComponent(prompt)}&image_size=square`;
}

export const mockMembers: Member[] = [
  {
    id: 'member-1',
    name: '李明',
    phone: '13800138001',
    gender: 'male',
    birthDate: '1990-05-15',
    height: 175,
    avatar: getAvatar('professional gym trainer portrait man athletic'),
    goal: '增肌塑形',
    level: 'intermediate',
    forbiddenExercises: '深度深蹲（膝盖旧伤）',
    remainingSessions: 24,
    joinDate: '2025-01-10',
    notes: '训练积极性高，饮食控制良好',
    createdAt: '2025-01-10T10:00:00Z',
    updatedAt: '2025-01-10T10:00:00Z'
  },
  {
    id: 'member-2',
    name: '王芳',
    phone: '13800138002',
    gender: 'female',
    birthDate: '1995-08-20',
    height: 165,
    avatar: getAvatar('fitness woman portrait athletic healthy lifestyle'),
    goal: '减脂塑形',
    level: 'beginner',
    forbiddenExercises: '无',
    remainingSessions: 18,
    joinDate: '2025-02-15',
    notes: '产后恢复训练，注意核心发力',
    createdAt: '2025-02-15T14:30:00Z',
    updatedAt: '2025-02-15T14:30:00Z'
  },
  {
    id: 'member-3',
    name: '张伟',
    phone: '13800138003',
    gender: 'male',
    birthDate: '1988-03-10',
    height: 180,
    avatar: getAvatar('strong man gym member portrait muscle'),
    goal: '力量提升',
    level: 'advanced',
    forbiddenExercises: '无',
    remainingSessions: 36,
    joinDate: '2024-11-01',
    notes: '备战健美比赛，训练强度大',
    createdAt: '2024-11-01T09:00:00Z',
    updatedAt: '2024-11-01T09:00:00Z'
  },
  {
    id: 'member-4',
    name: '陈静',
    phone: '13800138004',
    gender: 'female',
    birthDate: '1992-11-25',
    height: 168,
    avatar: getAvatar('yoga woman portrait fitness healthy lifestyle'),
    goal: '体态调整',
    level: 'beginner',
    forbiddenExercises: '颈部剧烈运动',
    remainingSessions: 12,
    joinDate: '2025-03-01',
    notes: '办公室人群，颈椎腰椎问题',
    createdAt: '2025-03-01T16:00:00Z',
    updatedAt: '2025-03-01T16:00:00Z'
  },
  {
    id: 'member-5',
    name: '刘强',
    phone: '13800138005',
    gender: 'male',
    birthDate: '1985-07-08',
    height: 172,
    avatar: getAvatar('middle aged man gym portrait fitness healthy'),
    goal: '健康管理',
    level: 'intermediate',
    forbiddenExercises: '大重量硬拉',
    remainingSessions: 8,
    joinDate: '2024-09-15',
    notes: '高血压，训练时注意监控心率',
    createdAt: '2024-09-15T11:00:00Z',
    updatedAt: '2024-09-15T11:00:00Z'
  },
  {
    id: 'member-6',
    name: '赵雪',
    phone: '13800138006',
    gender: 'female',
    birthDate: '1998-04-18',
    height: 163,
    avatar: getAvatar('young woman fitness portrait athletic healthy'),
    goal: '蜜桃臀训练',
    level: 'intermediate',
    forbiddenExercises: '无',
    remainingSessions: 30,
    joinDate: '2025-01-20',
    notes: '热爱健身，自律性强',
    createdAt: '2025-01-20T13:00:00Z',
    updatedAt: '2025-01-20T13:00:00Z'
  }
];

const weekStart = formatDate(getWeekStart());
const weekEnd = formatDate(getWeekEnd());

export const mockPlans: TrainingPlan[] = [
  {
    id: 'plan-1',
    memberId: 'member-1',
    weekStart,
    weekEnd,
    name: '增肌周计划',
    notes: '本周侧重胸背训练',
    exercises: [
      {
        id: 'ex-1',
        name: '平板卧推',
        dayOfWeek: 0,
        sets: 4,
        repsRange: '8-12',
        weight: 60,
        intensity: 'high',
        orderIndex: 1,
        notes: '注意肩胛后收'
      },
      {
        id: 'ex-2',
        name: '上斜哑铃飞鸟',
        dayOfWeek: 0,
        sets: 3,
        repsRange: '12-15',
        weight: 20,
        intensity: 'medium',
        orderIndex: 2,
        notes: ''
      },
      {
        id: 'ex-3',
        name: '引体向上',
        dayOfWeek: 2,
        sets: 4,
        repsRange: '6-10',
        weight: 0,
        intensity: 'high',
        orderIndex: 1,
        notes: '宽握距'
      },
      {
        id: 'ex-4',
        name: '坐姿划船',
        dayOfWeek: 2,
        sets: 4,
        repsRange: '10-12',
        weight: 50,
        intensity: 'medium',
        orderIndex: 2,
        notes: ''
      },
      {
        id: 'ex-5',
        name: '腿举',
        dayOfWeek: 4,
        sets: 4,
        repsRange: '12-15',
        weight: 120,
        intensity: 'high',
        orderIndex: 1,
        notes: '膝盖不超过脚尖'
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'plan-2',
    memberId: 'member-2',
    weekStart,
    weekEnd,
    name: '减脂周计划',
    notes: 'HIIT+力量组合',
    exercises: [
      {
        id: 'ex-6',
        name: '开合跳',
        dayOfWeek: 0,
        sets: 3,
        repsRange: '30秒',
        weight: 0,
        intensity: 'high',
        orderIndex: 1,
        notes: '热身'
      },
      {
        id: 'ex-7',
        name: '深蹲跳',
        dayOfWeek: 0,
        sets: 4,
        repsRange: '15',
        weight: 0,
        intensity: 'high',
        orderIndex: 2,
        notes: ''
      },
      {
        id: 'ex-8',
        name: '哑铃肩推',
        dayOfWeek: 2,
        sets: 3,
        repsRange: '12-15',
        weight: 8,
        intensity: 'medium',
        orderIndex: 1,
        notes: ''
      },
      {
        id: 'ex-9',
        name: '平板支撑',
        dayOfWeek: 4,
        sets: 3,
        repsRange: '45秒',
        weight: 0,
        intensity: 'medium',
        orderIndex: 1,
        notes: '核心收紧'
      }
    ],
    createdAt: new Date().toISOString()
  }
];

const today = new Date();
const yesterday = addDays(today, -1);
const twoDaysAgo = addDays(today, -2);

export const mockRecords: TrainingRecord[] = [
  {
    id: 'record-1',
    memberId: 'member-1',
    planId: 'plan-1',
    trainingDate: formatDate(twoDaysAgo),
    rpe: 8,
    notes: '状态不错，卧推重量突破',
    photos: [],
    sets: [
      {
        id: 'set-1',
        exerciseName: '平板卧推',
        setNumber: 1,
        actualWeight: 60,
        actualReps: 10,
        rpe: 7,
        completed: true
      },
      {
        id: 'set-2',
        exerciseName: '平板卧推',
        setNumber: 2,
        actualWeight: 60,
        actualReps: 10,
        rpe: 8,
        completed: true
      },
      {
        id: 'set-3',
        exerciseName: '平板卧推',
        setNumber: 3,
        actualWeight: 60,
        actualReps: 9,
        rpe: 9,
        completed: true
      },
      {
        id: 'set-4',
        exerciseName: '平板卧推',
        setNumber: 4,
        actualWeight: 62.5,
        actualReps: 8,
        rpe: 9,
        completed: true
      },
      {
        id: 'set-5',
        exerciseName: '上斜哑铃飞鸟',
        setNumber: 1,
        actualWeight: 20,
        actualReps: 12,
        rpe: 6,
        completed: true
      },
      {
        id: 'set-6',
        exerciseName: '上斜哑铃飞鸟',
        setNumber: 2,
        actualWeight: 20,
        actualReps: 12,
        rpe: 7,
        completed: true
      },
      {
        id: 'set-7',
        exerciseName: '上斜哑铃飞鸟',
        setNumber: 3,
        actualWeight: 20,
        actualReps: 10,
        rpe: 8,
        completed: true
      }
    ],
    createdAt: twoDaysAgo.toISOString()
  },
  {
    id: 'record-2',
    memberId: 'member-1',
    planId: 'plan-1',
    trainingDate: formatDate(yesterday),
    rpe: 7,
    notes: '背部训练日',
    photos: [],
    sets: [
      {
        id: 'set-8',
        exerciseName: '引体向上',
        setNumber: 1,
        actualWeight: 0,
        actualReps: 8,
        rpe: 8,
        completed: true
      },
      {
        id: 'set-9',
        exerciseName: '引体向上',
        setNumber: 2,
        actualWeight: 0,
        actualReps: 7,
        rpe: 8,
        completed: true
      },
      {
        id: 'set-10',
        exerciseName: '引体向上',
        setNumber: 3,
        actualWeight: 0,
        actualReps: 6,
        rpe: 9,
        completed: true
      },
      {
        id: 'set-11',
        exerciseName: '引体向上',
        setNumber: 4,
        actualWeight: 0,
        actualReps: 5,
        rpe: 9,
        completed: true
      },
      {
        id: 'set-12',
        exerciseName: '坐姿划船',
        setNumber: 1,
        actualWeight: 50,
        actualReps: 12,
        rpe: 6,
        completed: true
      },
      {
        id: 'set-13',
        exerciseName: '坐姿划船',
        setNumber: 2,
        actualWeight: 50,
        actualReps: 12,
        rpe: 7,
        completed: true
      },
      {
        id: 'set-14',
        exerciseName: '坐姿划船',
        setNumber: 3,
        actualWeight: 55,
        actualReps: 10,
        rpe: 8,
        completed: true
      },
      {
        id: 'set-15',
        exerciseName: '坐姿划船',
        setNumber: 4,
        actualWeight: 55,
        actualReps: 10,
        rpe: 8,
        completed: true
      }
    ],
    createdAt: yesterday.toISOString()
  },
  {
    id: 'record-3',
    memberId: 'member-2',
    planId: 'plan-2',
    trainingDate: formatDate(yesterday),
    rpe: 7,
    notes: '完成度不错，继续保持',
    photos: [],
    sets: [
      {
        id: 'set-16',
        exerciseName: '开合跳',
        setNumber: 1,
        actualWeight: 0,
        actualReps: 30,
        rpe: 6,
        completed: true
      },
      {
        id: 'set-17',
        exerciseName: '深蹲跳',
        setNumber: 1,
        actualWeight: 0,
        actualReps: 15,
        rpe: 7,
        completed: true
      }
    ],
    createdAt: yesterday.toISOString()
  }
];

export const mockAssessments: Assessment[] = [
  {
    id: 'assess-1',
    memberId: 'member-1',
    assessmentDate: '2025-01-10',
    weight: 75,
    bodyFat: 18.5,
    muscleMass: 32.5,
    bmi: 24.5,
    chest: 98,
    waist: 82,
    hips: 95,
    leftArm: 35,
    rightArm: 35.5,
    leftThigh: 58,
    rightThigh: 58.5,
    notes: '初始体测数据',
    nextReminder: formatDate(addDays(today, -7))
  },
  {
    id: 'assess-2',
    memberId: 'member-1',
    assessmentDate: '2025-03-01',
    weight: 76.5,
    bodyFat: 16.8,
    muscleMass: 34.2,
    bmi: 25.0,
    chest: 100,
    waist: 80,
    hips: 96,
    leftArm: 36,
    rightArm: 36.5,
    leftThigh: 59,
    rightThigh: 59.5,
    notes: '肌肉量增加明显，体脂下降',
    nextReminder: formatDate(addDays(today, 23))
  },
  {
    id: 'assess-3',
    memberId: 'member-1',
    assessmentDate: formatDate(today),
    weight: 78,
    bodyFat: 15.2,
    muscleMass: 35.8,
    bmi: 25.5,
    chest: 102,
    waist: 78,
    hips: 97,
    leftArm: 37,
    rightArm: 37.5,
    leftThigh: 60,
    rightThigh: 60.5,
    notes: '增肌效果显著，继续保持',
    nextReminder: formatDate(addDays(today, 30))
  },
  {
    id: 'assess-4',
    memberId: 'member-2',
    assessmentDate: '2025-02-15',
    weight: 68,
    bodyFat: 28.5,
    muscleMass: 22.8,
    bmi: 25.0,
    chest: 90,
    waist: 78,
    hips: 96,
    leftArm: 28,
    rightArm: 28,
    leftThigh: 54,
    rightThigh: 54,
    notes: '产后恢复训练初始数据',
    nextReminder: formatDate(addDays(today, 15))
  },
  {
    id: 'assess-5',
    memberId: 'member-2',
    assessmentDate: formatDate(addDays(today, -10)),
    weight: 65,
    bodyFat: 25.8,
    muscleMass: 24.2,
    bmi: 23.9,
    chest: 88,
    waist: 74,
    hips: 94,
    leftArm: 29,
    rightArm: 29,
    leftThigh: 53,
    rightThigh: 53,
    notes: '减脂效果不错，继续努力',
    nextReminder: formatDate(addDays(today, 20))
  },
  {
    id: 'assess-6',
    memberId: 'member-3',
    assessmentDate: '2024-11-01',
    weight: 85,
    bodyFat: 12.5,
    muscleMass: 42.5,
    bmi: 26.2,
    chest: 110,
    waist: 82,
    hips: 100,
    leftArm: 40,
    rightArm: 40.5,
    leftThigh: 65,
    rightThigh: 65.5,
    notes: '备赛初始数据',
    nextReminder: formatDate(addDays(today, 45))
  }
];

const tomorrow = addDays(today, 1);
const dayAfterTomorrow = addDays(today, 2);

export const mockAppointments: Appointment[] = [
  {
    id: 'apt-1',
    memberId: 'member-1',
    appointmentDate: formatDate(today),
    startTime: '10:00',
    endTime: '11:00',
    status: 'scheduled',
    type: 'regular',
    notes: '胸肌训练日',
    createdAt: new Date().toISOString()
  },
  {
    id: 'apt-2',
    memberId: 'member-2',
    appointmentDate: formatDate(today),
    startTime: '14:00',
    endTime: '15:00',
    status: 'scheduled',
    type: 'regular',
    notes: 'HIIT训练',
    createdAt: new Date().toISOString()
  },
  {
    id: 'apt-3',
    memberId: 'member-3',
    appointmentDate: formatDate(today),
    startTime: '16:00',
    endTime: '17:30',
    status: 'scheduled',
    type: 'regular',
    notes: '腿部大重量训练',
    createdAt: new Date().toISOString()
  },
  {
    id: 'apt-4',
    memberId: 'member-1',
    appointmentDate: formatDate(tomorrow),
    startTime: '10:00',
    endTime: '11:00',
    status: 'scheduled',
    type: 'regular',
    notes: '背部训练',
    createdAt: new Date().toISOString()
  },
  {
    id: 'apt-5',
    memberId: 'member-4',
    appointmentDate: formatDate(tomorrow),
    startTime: '15:00',
    endTime: '16:00',
    status: 'scheduled',
    type: 'regular',
    notes: '体态调整训练',
    createdAt: new Date().toISOString()
  },
  {
    id: 'apt-6',
    memberId: 'member-5',
    appointmentDate: formatDate(tomorrow),
    startTime: '10:00',
    endTime: '11:00',
    status: 'scheduled',
    type: 'regular',
    notes: '健康管理训练',
    createdAt: new Date().toISOString()
  },
  {
    id: 'apt-7',
    memberId: 'member-6',
    appointmentDate: formatDate(dayAfterTomorrow),
    startTime: '18:00',
    endTime: '19:00',
    status: 'scheduled',
    type: 'regular',
    notes: '臀部训练',
    createdAt: new Date().toISOString()
  },
  {
    id: 'apt-8',
    memberId: 'member-2',
    appointmentDate: formatDate(dayAfterTomorrow),
    startTime: '10:00',
    endTime: '11:00',
    status: 'leave',
    type: 'regular',
    notes: '会员请假',
    createdAt: new Date().toISOString()
  }
];

export const mockTemplates: PlanTemplate[] = [
  {
    id: 'template-1',
    name: '新手增肌入门计划',
    goalType: '增肌',
    exercises: [
      {
        id: 'tpl-ex-1',
        name: '固定器械卧推',
        dayOfWeek: 0,
        sets: 3,
        repsRange: '12-15',
        weight: 0,
        intensity: 'low',
        orderIndex: 1,
        notes: '感受胸部发力'
      },
      {
        id: 'tpl-ex-2',
        name: '坐姿推胸',
        dayOfWeek: 0,
        sets: 3,
        repsRange: '12-15',
        weight: 0,
        intensity: 'low',
        orderIndex: 2,
        notes: ''
      },
      {
        id: 'tpl-ex-3',
        name: '高位下拉',
        dayOfWeek: 2,
        sets: 3,
        repsRange: '12-15',
        weight: 0,
        intensity: 'low',
        orderIndex: 1,
        notes: ''
      },
      {
        id: 'tpl-ex-4',
        name: '坐姿划船',
        dayOfWeek: 2,
        sets: 3,
        repsRange: '12-15',
        weight: 0,
        intensity: 'low',
        orderIndex: 2,
        notes: ''
      },
      {
        id: 'tpl-ex-5',
        name: '固定器械腿举',
        dayOfWeek: 4,
        sets: 3,
        repsRange: '15-20',
        weight: 0,
        intensity: 'low',
        orderIndex: 1,
        notes: ''
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'template-2',
    name: '减脂HIIT计划',
    goalType: '减脂',
    exercises: [
      {
        id: 'tpl-ex-6',
        name: '开合跳',
        dayOfWeek: 0,
        sets: 4,
        repsRange: '30秒',
        weight: 0,
        intensity: 'high',
        orderIndex: 1,
        notes: ''
      },
      {
        id: 'tpl-ex-7',
        name: '高抬腿',
        dayOfWeek: 0,
        sets: 4,
        repsRange: '30秒',
        weight: 0,
        intensity: 'high',
        orderIndex: 2,
        notes: ''
      },
      {
        id: 'tpl-ex-8',
        name: '波比跳',
        dayOfWeek: 0,
        sets: 3,
        repsRange: '10',
        weight: 0,
        intensity: 'high',
        orderIndex: 3,
        notes: ''
      },
      {
        id: 'tpl-ex-9',
        name: '箭步蹲',
        dayOfWeek: 2,
        sets: 3,
        repsRange: '12/腿',
        weight: 0,
        intensity: 'medium',
        orderIndex: 1,
        notes: ''
      },
      {
        id: 'tpl-ex-10',
        name: '平板支撑',
        dayOfWeek: 4,
        sets: 3,
        repsRange: '45秒',
        weight: 0,
        intensity: 'medium',
        orderIndex: 1,
        notes: ''
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'template-3',
    name: '高级力量举计划',
    goalType: '力量',
    exercises: [
      {
        id: 'tpl-ex-11',
        name: '平板卧推',
        dayOfWeek: 0,
        sets: 5,
        repsRange: '5-8',
        weight: 0,
        intensity: 'high',
        orderIndex: 1,
        notes: '大重量低次数'
      },
      {
        id: 'tpl-ex-12',
        name: '窄距卧推',
        dayOfWeek: 0,
        sets: 4,
        repsRange: '6-8',
        weight: 0,
        intensity: 'high',
        orderIndex: 2,
        notes: ''
      },
      {
        id: 'tpl-ex-13',
        name: '硬拉',
        dayOfWeek: 2,
        sets: 5,
        repsRange: '3-5',
        weight: 0,
        intensity: 'high',
        orderIndex: 1,
        notes: '注意腰背挺直'
      },
      {
        id: 'tpl-ex-14',
        name: '杠铃划船',
        dayOfWeek: 2,
        sets: 4,
        repsRange: '6-8',
        weight: 0,
        intensity: 'high',
        orderIndex: 2,
        notes: ''
      },
      {
        id: 'tpl-ex-15',
        name: '深蹲',
        dayOfWeek: 4,
        sets: 5,
        repsRange: '5-8',
        weight: 0,
        intensity: 'high',
        orderIndex: 1,
        notes: ''
      }
    ],
    createdAt: new Date().toISOString()
  }
];

export function generateIdSeed(): string {
  return generateId();
}
