import { useState, useMemo } from 'react';
import { Search, Plus, Download, Filter } from 'lucide-react';
import { useMemberStore } from '../store/useMemberStore';
import { useAssessmentStore } from '../store/useAssessmentStore';
import { useRecordStore } from '../store/useRecordStore';
import PageHeader from '../components/Layout/PageHeader';
import MemberCard from '../components/common/MemberCard';
import MemberForm from '../components/common/MemberForm';
import Modal from '../components/ui/Modal';
import type { Member } from '../types';
import { exportMembersExcel, exportMemberSummaryPDF } from '../utils/export';

export default function Members() {
  const { members, searchQuery, filterLevel, setSearchQuery, setFilterLevel, addMember, updateMember, deleteMember, getFilteredMembers } = useMemberStore();
  const { getMemberAssessments } = useAssessmentStore();
  const { getMemberRecords } = useRecordStore();
  
  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const filteredMembers = useMemo(() => getFilteredMembers(), [getFilteredMembers, searchQuery, filterLevel, members]);

  const handleAddMember = (data: Omit<Member, 'id' | 'createdAt' | 'updatedAt'>) => {
    addMember(data);
    setShowForm(false);
  };

  const handleEditMember = (data: Omit<Member, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingMember) {
      updateMember(editingMember.id, data);
      setEditingMember(null);
      setShowForm(false);
    }
  };

  const handleDeleteMember = (id: string) => {
    deleteMember(id);
    setShowDeleteConfirm(null);
  };

  const handleExportAll = () => {
    exportMembersExcel(members);
  };

  const handleExportMemberSummary = (member: Member) => {
    const records = getMemberRecords(member.id);
    const assessments = getMemberAssessments(member.id);
    exportMemberSummaryPDF(member, records, assessments);
  };

  const openEditForm = (member: Member) => {
    setEditingMember(member);
    setShowForm(true);
  };

  const openAddForm = () => {
    setEditingMember(null);
    setShowForm(true);
  };

  return (
    <div className="min-h-screen">
      <PageHeader
        title="会员列表"
        subtitle={`共 ${members.length} 位会员`}
        actions={
          <>
            <button onClick={handleExportAll} className="btn-secondary flex items-center gap-2">
              <Download className="w-4 h-4" />
              导出全部
            </button>
            <button onClick={openAddForm} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" />
              新建会员
            </button>
          </>
        }
      />

      <main className="p-6">
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="relative flex-1 min-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
            <input
              type="text"
              placeholder="搜索会员姓名或电话..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-dark-500" />
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="input w-auto"
            >
              <option value="all">全部水平</option>
              <option value="beginner">初级</option>
              <option value="intermediate">中级</option>
              <option value="advanced">高级</option>
            </select>
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-800 flex items-center justify-center">
              <Search className="w-8 h-8 text-dark-500" />
            </div>
            <h3 className="text-lg font-medium mb-2">暂无会员</h3>
            <p className="text-dark-400 mb-4">
              {searchQuery || filterLevel !== 'all' ? '没有找到匹配的会员' : '点击上方按钮创建第一个会员'}
            </p>
            {!searchQuery && filterLevel === 'all' && (
              <button onClick={openAddForm} className="btn-primary">
                创建会员
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMembers.map((member, index) => (
              <div key={member.id} style={{ animationDelay: `${index * 50}ms` }}>
                <MemberCard
                  member={member}
                  onEdit={openEditForm}
                  onDelete={(id) => setShowDeleteConfirm(id)}
                />
                <button
                  onClick={() => handleExportMemberSummary(member)}
                  className="w-full mt-2 btn-secondary text-sm py-1.5"
                >
                  导出训练摘要
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingMember(null); }}
        title={editingMember ? '编辑会员档案' : '新建会员档案'}
        size="lg"
      >
        <MemberForm
          member={editingMember}
          onSubmit={editingMember ? handleEditMember : handleAddMember}
          onCancel={() => { setShowForm(false); setEditingMember(null); }}
        />
      </Modal>

      <Modal
        isOpen={!!showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(null)}
        title="确认删除"
        size="sm"
        footer={
          <>
            <button onClick={() => setShowDeleteConfirm(null)} className="btn-secondary">
              取消
            </button>
            <button onClick={() => showDeleteConfirm && handleDeleteMember(showDeleteConfirm)} className="btn-danger">
              确认删除
            </button>
          </>
        }
      >
        <p className="text-dark-300">确定要删除这位会员吗？所有相关的训练记录、计划和体测数据也将被删除。此操作不可撤销。</p>
      </Modal>
    </div>
  );
}
