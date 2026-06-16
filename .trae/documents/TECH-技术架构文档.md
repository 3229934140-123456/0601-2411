## 1. 架构设计

```mermaid
graph TD
    A["浏览器"] --> B["React 18 应用层"]
    B --> C["路由层 (react-router-dom)"]
    C --> D["页面组件层"]
    D --> E["通用组件层"]
    D --> F["状态管理层 (Zustand)"]
    F --> G["本地持久化 (localStorage)"]
    E --> H["样式层 (Tailwind CSS)"]
    D --> I["图表库 (Chart.js + react-chartjs-2)"]
    D --> J["图标库 (lucide-react)"]
    
    style A fill:#0F172A,color:#fff
    style B fill:#F97316,color:#fff
    style C fill:#10B981,color:#fff
    style D fill:#3B82F6,color:#fff
    style E fill:#8B5CF6,color:#fff
    style F fill:#F59E0B,color:#fff
    style G fill:#6B7280,color:#fff
    style H fill:#EC4899,color:#fff
    style I fill:#14B8A6,color:#fff
    style J fill:#6366F1,color:#fff
```

## 2. 技术说明

### 2.1 核心技术栈

- **前端框架**: React 18 + TypeScript 5
- **构建工具**: Vite 5
- **样式方案**: Tailwind CSS 3.4
- **状态管理**: Zustand 4.5（轻量级，适合纯前端应用）
- **路由管理**: React Router DOM 6
- **图表库**: Chart.js 4 + react-chartjs-2 5
- **图标库**: lucide-react 0.344
- **数据持久化**: localStorage（纯前端存储）
- **导出功能**: jsPDF + jspdf-autotable（PDF导出），SheetJS + xlsx（Excel导出）

### 2.2 项目初始化方式

使用 Vite React TypeScript 模板初始化项目：
```bash
npm init vite-init@latest -y . "--" --template react-ts --force
```

### 2.3 后端服务

- 无后端服务，纯前端应用
- 所有数据存储在浏览器 localStorage 中
- 内置完整 Mock 数据用于演示

## 3. 路由定义

| 路由路径 | 页面名称 | 说明 |
|----------|---------|------|
| `/` | 会员列表 | 默认首页，展示所有会员 |
| `/members` | 会员列表 | 会员档案管理 |
| `/plans/:memberId` | 训练计划 | 按会员展示和编排训练计划 |
| `/records/:memberId` | 课后记录 | 记录训练完成情况 |
| `/assessments/:memberId` | 体测对比 | 体测数据管理与趋势分析 |
| `/calendar` | 预约日历 | 课程预约与日程管理 |

## 4. 数据模型

### 4.1 ER 图

```mermaid
erDiagram
    MEMBER ||--o{ TRAINING_PLAN : has
    MEMBER ||--o{ TRAINING_RECORD : has
    MEMBER ||--o{ ASSESSMENT : has
    MEMBER ||--o{ APPOINTMENT : has
    TRAINING_PLAN ||--o{ PLAN_EXERCISE : contains
    TRAINING_RECORD ||--o{ RECORD_SET : contains
    APPOINTMENT ||--o| APPOINTMENT : "rescheduled_from"

    MEMBER {
        string id PK
        string name
        string phone
        string gender
        date birth_date
        number height
        string avatar
        string goal
        string level
        string forbidden_exercises
        number remaining_sessions
        date join_date
        string notes
        datetime created_at
        datetime updated_at
    }

    TRAINING_PLAN {
        string id PK
        string member_id FK
        date week_start
        date week_end
        string name
        string notes
        datetime created_at
    }

    PLAN_EXERCISE {
        string id PK
        string plan_id FK
        string name
        string day_of_week
        number sets
        string reps_range
        number weight
        string intensity
        number order_index
        string notes
    }

    TRAINING_RECORD {
        string id PK
        string member_id FK
        string plan_id FK
        date training_date
        number rpe
        string notes
        string[] photos
        datetime created_at
    }

    RECORD_SET {
        string id PK
        string record_id FK
        string exercise_name
        number set_number
        number actual_weight
        number actual_reps
        number rpe
        boolean completed
    }

    ASSESSMENT {
        string id PK
        string member_id FK
        date assessment_date
        number weight
        number body_fat
        number muscle_mass
        number bmi
        number chest
        number waist
        number hips
        number left_arm
        number right_arm
        number left_thigh
        number right_thigh
        string notes
        date next_reminder
    }

    APPOINTMENT {
        string id PK
        string member_id FK
        date appointment_date
        string start_time
        string end_time
        string status
        string type
        string rescheduled_from FK
        string notes
        datetime created_at
    }

    PLAN_TEMPLATE {
        string id PK
        string name
        string goal_type
        PLAN_EXERCISE[] exercises
        datetime created_at
    }
```

### 4.2 TypeScript 类型定义

```typescript
// 会员
interface Member {
  id: string;
  name: string;
  phone: string;
  gender: 'male' | 'female';
  birthDate: string;
  height: number;
  avatar: string;
  goal: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  forbiddenExercises: string;
  remainingSessions: number;
  joinDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

// 训练计划
interface TrainingPlan {
  id: string;
  memberId: string;
  weekStart: string;
  weekEnd: string;
  name: string;
  notes: string;
  exercises: PlanExercise[];
  createdAt: string;
}

interface PlanExercise {
  id: string;
  name: string;
  dayOfWeek: number;
  sets: number;
  repsRange: string;
  weight: number;
  intensity: 'low' | 'medium' | 'high';
  orderIndex: number;
  notes: string;
}

// 训练记录
interface TrainingRecord {
  id: string;
  memberId: string;
  planId: string;
  trainingDate: string;
  rpe: number;
  notes: string;
  photos: string[];
  sets: RecordSet[];
  createdAt: string;
}

interface RecordSet {
  id: string;
  exerciseName: string;
  setNumber: number;
  actualWeight: number;
  actualReps: number;
  rpe: number;
  completed: boolean;
}

// 体测数据
interface Assessment {
  id: string;
  memberId: string;
  assessmentDate: string;
  weight: number;
  bodyFat: number;
  muscleMass: number;
  bmi: number;
  chest: number;
  waist: number;
  hips: number;
  leftArm: number;
  rightArm: number;
  leftThigh: number;
  rightThigh: number;
  notes: string;
  nextReminder: string;
}

// 预约
interface Appointment {
  id: string;
  memberId: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'leave' | 'rescheduled';
  type: 'regular' | 'makeup';
  rescheduledFrom?: string;
  notes: string;
  createdAt: string;
}

// 计划模板
interface PlanTemplate {
  id: string;
  name: string;
  goalType: string;
  exercises: PlanExercise[];
  createdAt: string;
}
```

## 5. 项目目录结构

```
src/
├── components/          # 通用组件
│   ├── Layout/         # 布局组件
│   │   ├── Sidebar.tsx
│   │   └── PageHeader.tsx
│   ├── ui/             # 基础UI组件
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Drawer.tsx
│   │   ├── Select.tsx
│   │   ├── DatePicker.tsx
│   │   └── Badge.tsx
│   └── common/         # 业务通用组件
│       ├── MemberCard.tsx
│       ├── ExerciseCard.tsx
│       └── PhotoUpload.tsx
├── pages/              # 页面组件
│   ├── Members.tsx
│   ├── TrainingPlan.tsx
│   ├── TrainingRecord.tsx
│   ├── Assessment.tsx
│   └── Calendar.tsx
├── store/              # Zustand状态管理
│   ├── useMemberStore.ts
│   ├── usePlanStore.ts
│   ├── useRecordStore.ts
│   ├── useAssessmentStore.ts
│   └── useAppointmentStore.ts
├── types/              # TypeScript类型定义
│   └── index.ts
├── utils/              # 工具函数
│   ├── date.ts
│   ├── export.ts
│   ├── storage.ts
│   └── validation.ts
├── mock/               # Mock数据
│   └── seedData.ts
├── hooks/              # 自定义Hooks
│   ├── useLocalStorage.ts
│   └── useExport.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 核心功能实现方案

### 6.1 状态管理（Zustand + localStorage）

```typescript
// 示例：会员状态管理
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface MemberState {
  members: Member[];
  selectedMember: Member | null;
  addMember: (member: Omit<Member, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMember: (id: string, member: Partial<Member>) => void;
  deleteMember: (id: string) => void;
  setSelectedMember: (member: Member | null) => void;
}

export const useMemberStore = create<MemberState>()(
  persist(
    (set) => ({
      members: [],
      selectedMember: null,
      addMember: (member) => set((state) => ({
        members: [...state.members, { ...member, id: generateId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }]
      })),
      // ...其他方法
    }),
    { name: 'member-storage' }
  )
);
```

### 6.2 图表实现（Chart.js）

- 体测趋势图：折线图展示多指标变化
- 训练频率：柱状图展示每周训练次数
- RPE分布：饼图展示主观疲劳分布

### 6.3 导出功能

- **PDF导出**：使用 jsPDF + jspdf-autotable 生成训练摘要报告
- **Excel导出**：使用 xlsx 库导出会员数据和训练记录
- 支持单个会员导出和批量导出

### 6.4 预约冲突检测

```typescript
function checkConflict(
  appointments: Appointment[],
  newAppointment: Omit<Appointment, 'id'>
): boolean {
  return appointments.some(apt => {
    if (apt.id === newAppointment.id || apt.status === 'cancelled') return false;
    if (apt.appointmentDate !== newAppointment.appointmentDate) return false;
    
    const newStart = timeToMinutes(newAppointment.startTime);
    const newEnd = timeToMinutes(newAppointment.endTime);
    const aptStart = timeToMinutes(apt.startTime);
    const aptEnd = timeToMinutes(apt.endTime);
    
    return !(newEnd <= aptStart || newStart >= aptEnd);
  });
}
```

## 7. 性能优化方案

1. **状态持久化优化**：使用 zustand persist 中间件，按需序列化
2. **组件懒加载**：使用 React.lazy 对非关键页面进行懒加载
3. **列表虚拟化**：会员列表超过100条时使用虚拟滚动
4. **防抖处理**：搜索输入框防抖300ms
5. **Memo优化**：对频繁渲染的组件使用 React.memo 和 useMemo
6. **图片压缩**：上传照片前使用 Canvas 压缩，减少存储占用
