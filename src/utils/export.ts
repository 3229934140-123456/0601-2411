import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Member, TrainingRecord, Assessment } from '../types';
import { formatDisplayDate } from './date';

export function exportMemberSummaryPDF(
  member: Member,
  records: TrainingRecord[],
  assessments: Assessment[]
): void {
  const doc = new jsPDF();
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`会员训练摘要 - ${member.name}`, 20, 20);
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`电话: ${member.phone}`, 20, 30);
  doc.text(`训练目标: ${member.goal}`, 20, 38);
  doc.text(`剩余课时: ${member.remainingSessions} 节`, 20, 46);
  
  const recentRecords = records.slice(-10).reverse();
  const tableData = recentRecords.map((record, index) => [
    formatDisplayDate(record.trainingDate),
    record.sets.filter(s => s.completed).length + '/' + record.sets.length,
    record.rpe || '-',
    record.notes || '-'
  ]);
  
  autoTable(doc, {
    head: [['训练日期', '完成组数', 'RPE', '备注']],
    body: tableData,
    startY: 55,
    styles: { fontSize: 10 },
    headStyles: { fillColor: [15, 23, 42] }
  });
  
  if (assessments.length > 0) {
    const latest = assessments[assessments.length - 1];
    const yStart = (doc as any).lastAutoTable.finalY + 15;
    
    doc.setFont('helvetica', 'bold');
    doc.text('最新体测数据', 20, yStart);
    
    const assessmentData = [
      ['体重', `${latest.weight} kg`],
      ['体脂率', `${latest.bodyFat} %`],
      ['肌肉量', `${latest.muscleMass} kg`],
      ['BMI', latest.bmi.toFixed(1)],
      ['胸围', `${latest.chest} cm`],
      ['腰围', `${latest.waist} cm`],
      ['臀围', `${latest.hips} cm`],
      ['测量日期', formatDisplayDate(latest.assessmentDate)]
    ];
    
    autoTable(doc, {
      body: assessmentData,
      startY: yStart + 5,
      styles: { fontSize: 10 },
      theme: 'grid'
    });
  }
  
  doc.save(`${member.name}-训练摘要.pdf`);
}

export function exportMembersExcel(members: Member[]): void {
  const data = members.map(member => ({
    '姓名': member.name,
    '电话': member.phone,
    '性别': member.gender === 'male' ? '男' : '女',
    '身高(cm)': member.height,
    '训练目标': member.goal,
    '训练水平': member.level === 'beginner' ? '初级' : member.level === 'intermediate' ? '中级' : '高级',
    '剩余课时': member.remainingSessions,
    '入会日期': formatDisplayDate(member.joinDate),
    '禁忌动作': member.forbiddenExercises,
    '备注': member.notes
  }));
  
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '会员列表');
  
  const colWidths = [
    { wch: 12 }, { wch: 15 }, { wch: 8 }, { wch: 10 },
    { wch: 15 }, { wch: 10 }, { wch: 10 }, { wch: 12 },
    { wch: 20 }, { wch: 30 }
  ];
  worksheet['!cols'] = colWidths;
  
  XLSX.writeFile(workbook, '会员列表.xlsx');
}

export function exportTrainingRecordsExcel(
  records: TrainingRecord[],
  memberName: string
): void {
  const data = records.flatMap(record => 
    record.sets.map(set => ({
      '训练日期': formatDisplayDate(record.trainingDate),
      '动作名称': set.exerciseName,
      '组数': set.setNumber,
      '重量(kg)': set.actualWeight,
      '次数': set.actualReps,
      'RPE': set.rpe,
      '是否完成': set.completed ? '是' : '否',
      '训练备注': record.notes || ''
    }))
  );
  
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '训练记录');
  
  XLSX.writeFile(workbook, `${memberName}-训练记录.xlsx`);
}
