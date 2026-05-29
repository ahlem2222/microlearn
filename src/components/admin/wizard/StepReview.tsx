import type { Lesson } from "@/data/lessons";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Film, HelpCircle, Clock, BookOpen, GraduationCap, Network, Image as ImageIcon, FileType2 } from "lucide-react";
import { getLessonThumbnail } from "@/components/admin/wizard/StepInfo";
import { IconRenderer } from "@/components/IconRenderer";

interface Props {
  data: Lesson;
}

const SUBJECT_LABEL: Record<string, string> = {
  math: "رياضيات",
  french: "فرنسية",
  arabic: "عربية",
  english: "إنجليزية",
  science: "علوم",
  history: "تاريخ",
};
const LEVEL_LABEL: Record<string, string> = {
  primary: "الابتدائي",
  middle: "المتوسط",
  high: "الثانوي",
};

export function StepReview({ data }: Props) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold mb-1">مراجعة قبل النشر</h2>
        <p className="text-sm text-muted-foreground">
          تأكد من المعلومات قبل النشر. يمكنك العودة لأي خطوة لتعديلها.
        </p>
      </div>

      {/* Hero preview */}
      <div
        className={`relative rounded-3xl p-6 md:p-8 text-white shadow-2xl overflow-hidden`}
      >
        <img
          src={getLessonThumbnail(data)}
          alt="Hero Preview"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
        <div className="absolute -top-12 -end-12 opacity-15 leading-none">
          <IconRenderer name={data.emoji || "Sparkles"} className="size-64" />
        </div>
        <div className="relative space-y-3">
          <div className="flex justify-start">
            <IconRenderer name={data.emoji || "Sparkles"} className="size-16" />
          </div>
          <h3 className="text-2xl md:text-3xl font-bold">
            {data.title.ar || "بدون عنوان"}
          </h3>
          <p className="text-sm md:text-base opacity-90">
            {data.description.ar || "بدون وصف"}
          </p>
          <div className="flex items-center gap-2 flex-wrap pt-2">
            <Badge className="bg-white/20 text-white border-0 backdrop-blur">
              <BookOpen className="size-3 me-1" />
              {SUBJECT_LABEL[data.subject]}
            </Badge>
            <Badge className="bg-white/20 text-white border-0 backdrop-blur">
              <GraduationCap className="size-3 me-1" />
              {LEVEL_LABEL[data.level]}
            </Badge>
            <Badge className="bg-white/20 text-white border-0 backdrop-blur">
              السنة {data.grade}
            </Badge>
            <Badge className="bg-white/20 text-white border-0 backdrop-blur">
              <Clock className="size-3 me-1" />
              {data.duration} د
            </Badge>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="rounded-2xl p-4 flex items-center gap-3 border-border/60">
          <div className="size-12 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
            <Film className="size-6" />
          </div>
          <div>
            <div className="text-2xl font-bold">{data.segments.length}</div>
            <div className="text-xs text-muted-foreground">فيديوهات</div>
          </div>
        </Card>
        <Card className="rounded-2xl p-4 flex items-center gap-3 border-border/60">
          <div className="size-12 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
            <HelpCircle className="size-6" />
          </div>
          <div>
            <div className="text-2xl font-bold">{data.quiz.length}</div>
            <div className="text-xs text-muted-foreground">أسئلة كويز</div>
          </div>
        </Card>
      </div>

      {/* Mindmap preview */}
      <div>
        <h4 className="font-bold mb-2 flex items-center gap-2">
          <Network className="size-4" />
          الخريطة الذهنية
        </h4>
        <div className="p-4 rounded-2xl bg-muted/40 border border-border/60">
          {!data.mindmap || (!data.mindmap.url && (!data.mindmap.customData || (!data.mindmap.customData.centralNode && (!data.mindmap.customData.branches || data.mindmap.customData.branches.length === 0)))) ? (
            <div className="text-sm text-muted-foreground italic text-center">لا توجد خريطة ذهنية</div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                {data.mindmap.type === "image" && <ImageIcon className="size-6" />}
                {data.mindmap.type === "pdf" && <FileType2 className="size-6" />}
                {data.mindmap.type === "custom" && <Network className="size-6" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold truncate">{data.mindmap.title || "خريطة ذهنية بدون عنوان"}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {data.mindmap.type === "image" && "صورة مرفوعة"}
                  {data.mindmap.type === "pdf" && "ملف PDF مرفوع"}
                  {data.mindmap.type === "custom" && `خريطة مبنية: "${data.mindmap.customData?.centralNode || 'المركز'}" مع ${(data.mindmap.customData?.branches || []).length} تفرعات`}
                </div>
              </div>
              {data.mindmap.type === "image" && data.mindmap.url && (
                <div className="size-16 rounded-lg overflow-hidden shrink-0 border border-border">
                  <img src={data.mindmap.url} alt="Mindmap thumb" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Segments preview */}
      <div>
        <h4 className="font-bold mb-2 flex items-center gap-2">
          <Film className="size-4" />
          الفيديوهات
        </h4>
        <div className="space-y-2">
          {data.segments.map((seg, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 rounded-2xl bg-muted/40 border border-border/60"
            >
              <div className="text-xs font-bold size-7 rounded-lg bg-background flex items-center justify-center shrink-0">
                {i + 1}
              </div>
              <div
                className={`size-10 rounded-xl bg-gradient-to-br ${seg.gradient} flex items-center justify-center text-lg shrink-0`}
              >
                <IconRenderer name={seg.visual || "Video"} className="size-5 text-white drop-shadow-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold truncate">
                  {seg.title.ar || "بدون عنوان"}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {seg.videoUrl ? "🔗 " + seg.videoUrl : "بدون رابط فيديو"}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quiz preview */}
      <div>
        <h4 className="font-bold mb-2 flex items-center gap-2">
          <HelpCircle className="size-4" />
          الأسئلة
        </h4>
        <div className="space-y-2">
          {data.quiz.map((q, i) => (
            <div
              key={i}
              className="p-3 rounded-2xl bg-muted/40 border border-border/60"
            >
              <div className="flex items-start gap-2 mb-2">
                <div className="text-xs font-bold size-7 rounded-lg bg-background flex items-center justify-center shrink-0">
                  {i + 1}
                </div>
                <div className="text-sm font-bold flex-1">
                  {q.q.ar || "بدون نص"}
                </div>
              </div>
              <div className="text-xs text-emerald-600 ps-9">
                ✓ {q.options[q.answer]?.ar || "—"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
