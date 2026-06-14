import { useState, useRef } from 'react';
import { Plus, X, User, Trash2, AlertTriangle } from 'lucide-react';
import Layout from '@/components/Layout';
import UnassignedBanner from '@/components/UnassignedBanner';
import { useStore } from '@/store/useStore';
import type { FamilyMember } from '@/types';
import { cn } from '@/lib/utils';

interface MemberFormData {
  name: string;
  relationship: string;
  birthYear: string;
  avatar: string;
}

const initialForm: MemberFormData = {
  name: '',
  relationship: '',
  birthYear: '',
  avatar: '',
};

const relationshipOptions = [
  '爷爷', '奶奶', '外公', '外婆',
  '爸爸', '妈妈', '叔叔', '阿姨',
  '哥哥', '姐姐', '弟弟', '妹妹',
  '老伴', '其他',
];

export default function FamilyMembers() {
  const {
    familyMembers,
    addFamilyMember,
    updateFamilyMember,
    deleteFamilyMember,
    answers,
    timelineEvents,
    photos,
  } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [formData, setFormData] = useState<MemberFormData>(initialForm);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignTarget, setAssignTarget] = useState<{
    type: 'answer' | 'event' | 'photo';
    id: string;
    label: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getMemberStats = (memberId: string) => ({
    answers: answers.filter((a) => a.memberId === memberId).length,
    events: timelineEvents.filter((e) => e.memberId === memberId).length,
    photos: photos.filter((p) => p.memberId === memberId).length,
  });

  const unassignedAnswers = answers.filter((a) => !a.memberId);
  const unassignedEvents = timelineEvents.filter((e) => !e.memberId);
  const unassignedPhotos = photos.filter((p) => !p.memberId);

  const openAddModal = () => {
    setEditingMember(null);
    setFormData(initialForm);
    setShowModal(true);
  };

  const openEditModal = (member: FamilyMember) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      relationship: member.relationship,
      birthYear: member.birthYear || '',
      avatar: member.avatar || '',
    });
    setShowModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setFormData((prev) => ({ ...prev, avatar: result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.relationship) return;

    if (editingMember) {
      updateFamilyMember(editingMember.id, {
        name: formData.name,
        relationship: formData.relationship,
        birthYear: formData.birthYear || undefined,
        avatar: formData.avatar || undefined,
      });
    } else {
      addFamilyMember({
        name: formData.name,
        relationship: formData.relationship,
        birthYear: formData.birthYear || undefined,
        avatar: formData.avatar || undefined,
      });
    }

    setShowModal(false);
    setFormData(initialForm);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDelete = (id: string) => {
    const stats = getMemberStats(id);
    const total = stats.answers + stats.events + stats.photos;
    const msg = total > 0
      ? `该成员关联了 ${stats.answers} 条回答、${stats.events} 个事件、${stats.photos} 张照片，删除后这些数据将变为未归属状态。确定删除吗？`
      : '确定要删除这个家庭成员吗？';
    if (confirm(msg)) {
      deleteFamilyMember(id);
    }
  };

  const openAssignModal = (type: 'answer' | 'event' | 'photo', id: string, label: string) => {
    setAssignTarget({ type, id, label });
    setShowAssignModal(true);
  };

  const handleAssign = (memberId: string) => {
    if (!assignTarget) return;
    const { type, id } = assignTarget;
    if (type === 'answer') {
      useStore.getState().updateAnswer(id, { memberId });
    } else if (type === 'event') {
      useStore.getState().updateTimelineEvent(id, { memberId });
    } else {
      useStore.getState().updatePhoto(id, { memberId });
    }
    setShowAssignModal(false);
    setAssignTarget(null);
  };

  const totalUnassigned = unassignedAnswers.length + unassignedEvents.length + unassignedPhotos.length;

  return (
    <Layout title="家庭成员">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-brown-900 mb-3">
            家庭成员
          </h1>
          <p className="text-brown-500">管理家庭成员，为每段记忆找到归属</p>
        </div>

        <div className="mb-6">
          <UnassignedBanner />
        </div>

        <div className="flex justify-center mb-10">
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-xl font-medium shadow-md hover:shadow-lg hover:from-violet-600 hover:to-purple-600 transition-all"
          >
            <Plus className="w-5 h-5" />
            添加家庭成员
          </button>
        </div>

        {familyMembers.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-brown-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-12 h-12 text-brown-300" />
            </div>
            <p className="text-brown-400 mb-2">还没有添加家庭成员</p>
            <p className="text-brown-300 text-sm">添加成员后，记录的每段记忆都可以关联到具体的人</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {familyMembers.map((member) => {
              const stats = getMemberStats(member.id);
              return (
                <div
                  key={member.id}
                  className="bg-white rounded-2xl p-5 shadow-card border border-brown-100/50 hover:shadow-card-hover transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      {member.avatar ? (
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-14 h-14 rounded-full object-cover border-2 border-brown-100"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brown-200 to-brown-300 flex items-center justify-center border-2 border-brown-100">
                          <User className="w-7 h-7 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-serif text-lg font-semibold text-brown-800 truncate">
                          {member.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-brown-100 text-brown-600">
                          {member.relationship}
                        </span>
                      </div>
                      {member.birthYear && (
                        <p className="text-sm text-brown-400 mb-2">{member.birthYear} 年生</p>
                      )}
                      <div className="flex gap-3 text-xs text-brown-400">
                        <span>{stats.answers} 条回答</span>
                        <span>{stats.events} 个事件</span>
                        <span>{stats.photos} 张照片</span>
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={() => openEditModal(member)}
                        className="p-2 rounded-lg hover:bg-brown-50 text-brown-400 hover:text-brown-600 transition-colors"
                      >
                        <User className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(member.id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-brown-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalUnassigned > 0 && familyMembers.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <h2 className="font-serif text-xl font-semibold text-brown-800">
                未归属数据
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                {totalUnassigned}
              </span>
            </div>
            <p className="text-sm text-brown-500 mb-4">以下数据尚未关联到家庭成员，点击可快速分配归属</p>

            {unassignedAnswers.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-brown-600 mb-2">未归属回答</h3>
                <div className="space-y-2">
                  {unassignedAnswers.map((answer) => (
                    <div
                      key={answer.id}
                      onClick={() => openAssignModal('answer', answer.id, answer.questionContent)}
                      className="p-3 rounded-xl bg-amber-50 border border-amber-100 cursor-pointer hover:bg-amber-100 transition-colors"
                    >
                      <p className="text-sm font-medium text-brown-700 line-clamp-1">
                        {answer.questionContent}
                      </p>
                      <p className="text-xs text-brown-400 line-clamp-1 mt-1">
                        {answer.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {unassignedEvents.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-brown-600 mb-2">未归属事件</h3>
                <div className="space-y-2">
                  {unassignedEvents.map((event) => (
                    <div
                      key={event.id}
                      onClick={() => openAssignModal('event', event.id, `${event.year} - ${event.title}`)}
                      className="p-3 rounded-xl bg-amber-50 border border-amber-100 cursor-pointer hover:bg-amber-100 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-brown-500 bg-brown-100 px-2 py-0.5 rounded">
                          {event.year}
                        </span>
                        <p className="text-sm font-medium text-brown-700 truncate">
                          {event.title}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {unassignedPhotos.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-brown-600 mb-2">未归属照片</h3>
                <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                  {unassignedPhotos.map((photo) => (
                    <div
                      key={photo.id}
                      onClick={() => openAssignModal('photo', photo.id, photo.title || '未命名照片')}
                      className="aspect-square rounded-lg overflow-hidden cursor-pointer relative border-2 border-amber-200 hover:border-amber-400 transition-colors"
                    >
                      <img
                        src={photo.dataUrl}
                        alt={photo.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-paper rounded-3xl w-full max-w-md p-6 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-xl font-semibold text-brown-800">
                {editingMember ? '编辑成员' : '添加家庭成员'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 -mr-2 rounded-lg hover:bg-brown-100 text-brown-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex justify-center">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative cursor-pointer group"
                >
                  {formData.avatar ? (
                    <img
                      src={formData.avatar}
                      alt="头像"
                      className="w-20 h-20 rounded-full object-cover border-2 border-brown-200"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-brown-100 flex items-center justify-center border-2 border-dashed border-brown-300 group-hover:border-brown-400 transition-colors">
                      <User className="w-8 h-8 text-brown-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <Plus className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-700 mb-1.5">
                  姓名 <span className="text-rust-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="请输入姓名"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-brown-200 text-brown-700 bg-white focus:outline-none focus:ring-2 focus:ring-brown-300 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-brown-700 mb-1.5">
                    关系 <span className="text-rust-500">*</span>
                  </label>
                  <select
                    value={formData.relationship}
                    onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-brown-200 text-brown-700 bg-white focus:outline-none focus:ring-2 focus:ring-brown-300 focus:border-transparent"
                    required
                  >
                    <option value="">选择关系</option>
                    {relationshipOptions.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-brown-700 mb-1.5">
                    出生年份
                  </label>
                  <input
                    type="text"
                    placeholder="如：1945"
                    value={formData.birthYear}
                    onChange={(e) => setFormData({ ...formData, birthYear: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-brown-200 text-brown-700 bg-white focus:outline-none focus:ring-2 focus:ring-brown-300 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setFormData(initialForm);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="flex-1 px-4 py-3 rounded-xl border border-brown-200 text-brown-600 font-medium hover:bg-brown-50 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={!formData.name || !formData.relationship}
                  className="flex-1 px-4 py-3 rounded-xl bg-brown-500 text-white font-medium hover:bg-brown-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingMember ? '保存修改' : '添加成员'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAssignModal && assignTarget && familyMembers.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-paper rounded-3xl w-full max-w-sm p-6 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-lg font-semibold text-brown-800">
                分配归属
              </h3>
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setAssignTarget(null);
                }}
                className="p-2 -mr-2 rounded-lg hover:bg-brown-100 text-brown-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-brown-500 mb-4 line-clamp-2">
              将「{assignTarget.label}」关联到：
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {familyMembers.map((member) => (
                <button
                  key={member.id}
                  onClick={() => handleAssign(member.id)}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all',
                    'bg-white border-brown-100 hover:bg-brown-50 hover:border-brown-300'
                  )}
                >
                  {member.avatar ? (
                    <img src={member.avatar} alt={member.name} className="w-9 h-9 rounded-full object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-brown-100 flex items-center justify-center">
                      <User className="w-4 h-4 text-brown-500" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-brown-700">{member.name}</p>
                    <p className="text-xs text-brown-400">{member.relationship}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
