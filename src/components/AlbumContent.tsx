import { forwardRef } from 'react';
import { Heart, Calendar, MapPin, Users, Clock, BookOpen, User } from 'lucide-react';
import type { Answer, TimelineEvent, Photo, FamilyMember } from '@/types';

interface AlbumContentProps {
  title: string;
  subtitle?: string;
  selectedAnswers: Answer[];
  selectedEvents: TimelineEvent[];
  selectedPhotos: Photo[];
  familyMembers: FamilyMember[];
}

const MemberSection = ({
  member,
  answers,
  events,
  photos,
}: {
  member: FamilyMember;
  answers: Answer[];
  events: TimelineEvent[];
  photos: Photo[];
}) => {
  const sortedEvents = [...events].sort((a, b) => a.year.localeCompare(b.year));
  const sortedAnswers = [...answers].sort((a, b) => a.createdAt - b.createdAt);
  const sortedPhotos = [...photos].sort((a, b) => a.createdAt - b.createdAt);

  return (
    <section className="mb-16">
      <div className="flex items-center gap-4 mb-8 pb-4 border-b border-brown-200">
        {member.avatar ? (
          <img src={member.avatar} alt={member.name} className="w-16 h-16 rounded-full object-cover border-2 border-brown-200" />
        ) : (
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brown-200 to-brown-300 flex items-center justify-center border-2 border-brown-200">
            <User className="w-8 h-8 text-white" />
          </div>
        )}
        <div>
          <h2 className="text-2xl font-bold text-brown-800">{member.name}</h2>
          <div className="flex items-center gap-3 text-sm text-brown-500 mt-1">
            <span>{member.relationship}</span>
            {member.birthYear && <span>{member.birthYear} 年生</span>}
          </div>
        </div>
      </div>

      {sortedEvents.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-brown-600" />
            <h3 className="text-xl font-bold text-brown-700">时间轴</h3>
          </div>
          <div className="space-y-4">
            {sortedEvents.map((event) => (
              <div key={event.id} className="bg-white/60 rounded-2xl p-5 border border-brown-100">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-brown-100 flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-xs text-brown-500">年份</span>
                    <span className="text-base font-bold text-brown-700">{event.year}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-brown-800 mb-1">{event.title}</h4>
                    <p className="text-brown-600 leading-relaxed text-sm">{event.description}</p>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-brown-400">
                      {event.people && (
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{event.people}</span>
                      )}
                      {event.location && (
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{event.location}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sortedAnswers.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-brown-600" />
            <h3 className="text-xl font-bold text-brown-700">问答记录</h3>
          </div>
          <div className="space-y-4">
            {sortedAnswers.map((answer, index) => (
              <div key={answer.id} className="bg-white/60 rounded-2xl p-5 border border-brown-100">
                <div className="flex items-start gap-3 mb-3">
                  <span className="w-7 h-7 rounded-full bg-rust-100 text-rust-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {index + 1}
                  </span>
                  <h4 className="text-base font-semibold text-brown-800 pt-0.5">{answer.questionContent}</h4>
                </div>
                <p className="text-brown-600 leading-relaxed pl-10 text-sm">{answer.content}</p>
                {answer.year && (
                  <div className="flex items-center gap-1 mt-2 pl-10 text-sm text-brown-400">
                    <Calendar className="w-3.5 h-3.5" />{answer.year}年
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {sortedPhotos.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-brown-600" />
            <h3 className="text-xl font-bold text-brown-700">照片故事</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {sortedPhotos.map((photo) => (
              <div key={photo.id} className="bg-white/60 rounded-2xl overflow-hidden border border-brown-100">
                <div className="aspect-square bg-brown-50">
                  <img src={photo.dataUrl} alt={photo.title} className="w-full h-full object-cover sepia-[0.1]" />
                </div>
                <div className="p-4">
                  <h4 className="text-base font-semibold text-brown-800 mb-1">{photo.title || '未命名照片'}</h4>
                  {photo.story && (
                    <p className="text-brown-600 text-sm leading-relaxed mb-2">{photo.story}</p>
                  )}
                  <div className="flex flex-wrap gap-3 text-xs text-brown-400">
                    {photo.year && (
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{photo.year}年</span>
                    )}
                    {photo.people && (
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{photo.people}</span>
                    )}
                    {photo.location && (
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{photo.location}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

const UnassignedSection = ({
  answers,
  events,
  photos,
}: {
  answers: Answer[];
  events: TimelineEvent[];
  photos: Photo[];
}) => {
  const sortedEvents = [...events].sort((a, b) => a.year.localeCompare(b.year));

  if (answers.length === 0 && events.length === 0 && photos.length === 0) return null;

  return (
    <section className="mb-16">
      <div className="flex items-center gap-4 mb-8 pb-4 border-b border-brown-200">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brown-100 to-brown-200 flex items-center justify-center border-2 border-brown-200">
          <Users className="w-8 h-8 text-brown-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-brown-800">未归属成员</h2>
          <p className="text-sm text-brown-500 mt-1">以下内容尚未关联到具体家庭成员</p>
        </div>
      </div>

      {sortedEvents.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-brown-600" />
            <h3 className="text-xl font-bold text-brown-700">时间轴</h3>
          </div>
          <div className="space-y-4">
            {sortedEvents.map((event) => (
              <div key={event.id} className="bg-white/60 rounded-2xl p-5 border border-brown-100">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-brown-100 flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-xs text-brown-500">年份</span>
                    <span className="text-base font-bold text-brown-700">{event.year}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-brown-800 mb-1">{event.title}</h4>
                    <p className="text-brown-600 leading-relaxed text-sm">{event.description}</p>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-brown-400">
                      {event.people && (
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{event.people}</span>
                      )}
                      {event.location && (
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{event.location}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {answers.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-brown-600" />
            <h3 className="text-xl font-bold text-brown-700">问答记录</h3>
          </div>
          <div className="space-y-4">
            {answers.map((answer, index) => (
              <div key={answer.id} className="bg-white/60 rounded-2xl p-5 border border-brown-100">
                <div className="flex items-start gap-3 mb-3">
                  <span className="w-7 h-7 rounded-full bg-rust-100 text-rust-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {index + 1}
                  </span>
                  <h4 className="text-base font-semibold text-brown-800 pt-0.5">{answer.questionContent}</h4>
                </div>
                <p className="text-brown-600 leading-relaxed pl-10 text-sm">{answer.content}</p>
                {answer.year && (
                  <div className="flex items-center gap-1 mt-2 pl-10 text-sm text-brown-400">
                    <Calendar className="w-3.5 h-3.5" />{answer.year}年
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {photos.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-brown-600" />
            <h3 className="text-xl font-bold text-brown-700">照片故事</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {photos.map((photo) => (
              <div key={photo.id} className="bg-white/60 rounded-2xl overflow-hidden border border-brown-100">
                <div className="aspect-square bg-brown-50">
                  <img src={photo.dataUrl} alt={photo.title} className="w-full h-full object-cover sepia-[0.1]" />
                </div>
                <div className="p-4">
                  <h4 className="text-base font-semibold text-brown-800 mb-1">{photo.title || '未命名照片'}</h4>
                  {photo.story && (
                    <p className="text-brown-600 text-sm leading-relaxed mb-2">{photo.story}</p>
                  )}
                  <div className="flex flex-wrap gap-3 text-xs text-brown-400">
                    {photo.year && (
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{photo.year}年</span>
                    )}
                    {photo.people && (
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{photo.people}</span>
                    )}
                    {photo.location && (
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{photo.location}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

const AlbumContent = forwardRef<HTMLDivElement, AlbumContentProps>(
  ({ title, subtitle, selectedAnswers, selectedEvents, selectedPhotos, familyMembers }, ref) => {
    const memberMap = new Map(familyMembers.map((m) => [m.id, m]));

    const memberIds = new Set<string>();
    selectedAnswers.forEach((a) => { if (a.memberId) memberIds.add(a.memberId); });
    selectedEvents.forEach((e) => { if (e.memberId) memberIds.add(e.memberId); });
    selectedPhotos.forEach((p) => { if (p.memberId) memberIds.add(p.memberId); });

    const unassignedAnswers = selectedAnswers.filter((a) => !a.memberId);
    const unassignedEvents = selectedEvents.filter((e) => !e.memberId);
    const unassignedPhotos = selectedPhotos.filter((p) => !p.memberId);
    const hasUnassigned = unassignedAnswers.length > 0 || unassignedEvents.length > 0 || unassignedPhotos.length > 0;

    const orderedMemberIds = [...memberIds].sort((a, b) => {
      const ma = memberMap.get(a);
      const mb = memberMap.get(b);
      return (ma?.birthYear || '').localeCompare(mb?.birthYear || '');
    });

    return (
      <div
        ref={ref}
        className="w-[800px] bg-gradient-to-b from-cream-50 via-paper to-cream-100 p-12"
        style={{ fontFamily: '"Noto Serif SC", Georgia, serif' }}
      >
        <div className="text-center mb-12 pb-8 border-b-2 border-brown-200">
          <div className="inline-flex items-center gap-2 mb-4">
            <Heart className="w-6 h-6 text-rust-500 fill-rust-500" />
          </div>
          <h1 className="text-4xl font-bold text-brown-800 mb-3">{title}</h1>
          {subtitle && <p className="text-brown-500 text-lg">{subtitle}</p>}
          <p className="text-brown-400 text-sm mt-4">用心记录 · 用爱珍藏</p>
        </div>

        {orderedMemberIds.map((memberId) => {
          const member = memberMap.get(memberId);
          if (!member) return null;
          return (
            <MemberSection
              key={memberId}
              member={member}
              answers={selectedAnswers.filter((a) => a.memberId === memberId)}
              events={selectedEvents.filter((e) => e.memberId === memberId)}
              photos={selectedPhotos.filter((p) => p.memberId === memberId)}
            />
          );
        })}

        {hasUnassigned && (
          <UnassignedSection
            answers={unassignedAnswers}
            events={unassignedEvents}
            photos={unassignedPhotos}
          />
        )}

        <div className="mt-16 pt-8 border-t-2 border-brown-200 text-center">
          <p className="text-brown-400 text-sm">家庭故事采集本 · 让爱与记忆永恒</p>
          <p className="text-brown-300 text-xs mt-2">
            {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>
    );
  }
);

AlbumContent.displayName = 'AlbumContent';

export default AlbumContent;
