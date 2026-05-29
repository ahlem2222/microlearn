import { useState } from "react";
import { Plus, Trash2, Network } from "lucide-react";
import { StepMindmap } from "@/components/admin/wizard/StepMindmap";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GRADIENTS, type Lesson, type LessonSegment, type QuizQuestion, type Subject, type Level } from "@/data/lessons";
import { getRequiredLang } from "@/lib/i18n-utils";

interface Props {
  initial: Lesson;
  isNew?: boolean;
  onSubmit: (lesson: Lesson) => void;
  onCancel: () => void;
}

export function LessonForm({ initial, isNew, onSubmit, onCancel }: Props) {
  const [data, setData] = useState<Lesson>(initial);

  const update = (patch: Partial<Lesson>) => setData((d) => ({ ...d, ...patch }));

  const updateTitle = (lang: "ar" | "fr" | "en", v: string) =>
    setData((d) => ({ ...d, title: { ...d.title, [lang]: v } }));
  const updateDesc = (lang: "ar" | "fr" | "en", v: string) =>
    setData((d) => ({ ...d, description: { ...d.description, [lang]: v } }));

  const addSegment = () =>
    setData((d) => ({
      ...d,
      segments: [
        ...d.segments,
        {
          title: { ar: "", fr: "", en: "" },
          caption: { ar: "", fr: "", en: "" },
          visual: "🎬",
          gradient: "from-blue-500 via-cyan-400 to-sky-300",
          videoUrl: "",
        },
      ],
    }));
  const removeSegment = (i: number) =>
    setData((d) => ({ ...d, segments: d.segments.filter((_, idx) => idx !== i) }));
  const patchSegment = (i: number, patch: Partial<LessonSegment>) =>
    setData((d) => ({
      ...d,
      segments: d.segments.map((s, idx) => (idx === i ? { ...s, ...patch } : s)),
    }));

  const addQuestion = () =>
    setData((d) => ({
      ...d,
      quiz: [
        ...d.quiz,
        {
          q: { ar: "", fr: "", en: "" },
          options: [
            { ar: "", fr: "", en: "" },
            { ar: "", fr: "", en: "" },
            { ar: "", fr: "", en: "" },
            { ar: "", fr: "", en: "" },
          ],
          answer: 0,
        },
      ],
    }));
  const removeQuestion = (i: number) =>
    setData((d) => ({ ...d, quiz: d.quiz.filter((_, idx) => idx !== i) }));
  const patchQuestion = (i: number, patch: Partial<QuizQuestion>) =>
    setData((d) => ({ ...d, quiz: d.quiz.map((q, idx) => (idx === i ? { ...q, ...patch } : q)) }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const reqLang = getRequiredLang(data.subject);
    if (!data.title[reqLang].trim()) return alert("أكمل العنوان باللغة المطلوبة");
    if (data.segments.length === 0) return alert("أضف مقطعاً واحداً على الأقل");
    if (data.segments.some((s) => !s.title[reqLang].trim())) return alert("أكمل عناوين المقاطع باللغة المطلوبة");
    if (data.quiz.length === 0) return alert("أضف سؤالاً واحداً على الأقل");
    if (data.quiz.some((q) => !q.q[reqLang].trim() || q.options.some((o) => !o[reqLang].trim()))) return alert("أكمل أسئلة وخيارات الكويز باللغة المطلوبة");
    onSubmit(data);
  };

  const reqLang = getRequiredLang(data.subject);

  return (
    <form onSubmit={submit} className="space-y-5">
      {/* Basic info */}
      <Card className="p-5 rounded-3xl space-y-4">
        <h2 className="font-bold text-lg">المعلومات الأساسية</h2>

        {isNew && (
          <div>
            <Label>المعرّف (اختياري — يُنشأ تلقائياً)</Label>
            <Input
              value={data.id}
              onChange={(e) => update({ id: e.target.value })}
              placeholder="my-lesson-id"
              className="rounded-xl"
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>العنوان (عربية) {reqLang === 'ar' && '*'}</Label>
            <Input value={data.title.ar} onChange={(e) => updateTitle("ar", e.target.value)} className="rounded-xl" />
          </div>
          <div>
            <Label>Titre (FR) {reqLang === 'fr' && '*'}</Label>
            <Input value={data.title.fr} onChange={(e) => updateTitle("fr", e.target.value)} className="rounded-xl" />
          </div>
          <div>
            <Label>Title (EN) {reqLang === 'en' && '*'}</Label>
            <Input value={data.title.en} onChange={(e) => updateTitle("en", e.target.value)} className="rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label>الوصف (عربية)</Label>
            <Textarea value={data.description.ar} onChange={(e) => updateDesc("ar", e.target.value)} className="rounded-xl" />
          </div>
          <div>
            <Label>Description (FR)</Label>
            <Textarea value={data.description.fr} onChange={(e) => updateDesc("fr", e.target.value)} className="rounded-xl" />
          </div>
          <div>
            <Label>Description (EN)</Label>
            <Textarea value={data.description.en} onChange={(e) => updateDesc("en", e.target.value)} className="rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div>
            <Label>المادة</Label>
            <Select value={data.subject} onValueChange={(v) => update({ subject: v as Subject })}>
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="math">رياضيات</SelectItem>
                <SelectItem value="french">فرنسية</SelectItem>
                <SelectItem value="arabic">عربية</SelectItem>
                <SelectItem value="english">إنجليزية</SelectItem>
                <SelectItem value="science">علوم</SelectItem>
                <SelectItem value="history">تاريخ</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>المستوى</Label>
            <Select
              value={data.level}
              onValueChange={(v) => {
                const level = v as Level;
                let grade = data.grade;
                if (level === "primary" && grade > 5) grade = 5;
                if (level === "middle" && grade > 4) grade = 4;
                if (level === "high" && grade > 3) grade = 3;
                update({ level, grade });
              }}
            >
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="primary">الابتدائي (5 سنوات)</SelectItem>
                <SelectItem value="middle">المتوسط (4 سنوات)</SelectItem>
                <SelectItem value="high">الثانوي (3 سنوات)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>السنة الدراسية</Label>
            <Select
              value={data.grade.toString()}
              onValueChange={(v) => update({ grade: Number(v) })}
            >
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Array.from(
                  { length: data.level === "primary" ? 5 : data.level === "middle" ? 4 : 3 },
                  (_, i) => i + 1
                ).map((g) => (
                  <SelectItem key={g} value={g.toString()}>السنة {g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>المدة (دقيقة)</Label>
            <Input type="number" min={1} max={60} value={data.duration} onChange={(e) => update({ duration: Number(e.target.value) || 1 })} className="rounded-xl" />
          </div>
          <div>
            <Label>الإيموجي</Label>
            <Input value={data.emoji} onChange={(e) => update({ emoji: e.target.value })} className="rounded-xl text-2xl" />
          </div>
          <div>
            <Label>التدرج اللوني</Label>
            <Select value={data.gradient} onValueChange={(v) => update({ gradient: v })}>
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                {GRADIENTS.map((g) => (
                  <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className={`h-16 rounded-2xl bg-gradient-to-br ${data.gradient} flex items-center justify-center text-4xl shadow-inner`}>
          {data.emoji}
        </div>
      </Card>

      {/* Segments */}
      <Card className="p-5 rounded-3xl space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">الفيديوهات القصيرة ({data.segments.length})</h2>
          <Button type="button" size="sm" variant="outline" onClick={addSegment} className="rounded-xl">
            <Plus className="size-4" /> فيديو
          </Button>
        </div>

        {data.segments.map((seg, i) => (
          <Card key={i} className="p-4 rounded-2xl bg-muted/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">فيديو #{i + 1}</span>
              <Button type="button" size="icon" variant="ghost" className="size-8 hover:text-destructive" onClick={() => removeSegment(i)}>
                <Trash2 className="size-4" />
              </Button>
            </div>

            <div>
              <Label className="text-xs">رابط الفيديو (YouTube/MP4) — اختياري</Label>
              <Input
                value={seg.videoUrl ?? ""}
                onChange={(e) => patchSegment(i, { videoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
                className="rounded-xl"
                dir="ltr"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <Input value={seg.title.ar} onChange={(e) => patchSegment(i, { title: { ...seg.title, ar: e.target.value } })} placeholder={`العنوان (عربية) ${reqLang === 'ar' ? '*' : ''}`} className="rounded-xl" />
              <Input value={seg.title.fr} onChange={(e) => patchSegment(i, { title: { ...seg.title, fr: e.target.value } })} placeholder={`Titre (FR) ${reqLang === 'fr' ? '*' : ''}`} className="rounded-xl" />
              <Input value={seg.title.en} onChange={(e) => patchSegment(i, { title: { ...seg.title, en: e.target.value } })} placeholder={`Title (EN) ${reqLang === 'en' ? '*' : ''}`} className="rounded-xl" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <Textarea value={seg.caption.ar} onChange={(e) => patchSegment(i, { caption: { ...seg.caption, ar: e.target.value } })} placeholder="الشرح (عربية)" className="rounded-xl" rows={2} />
              <Textarea value={seg.caption.fr} onChange={(e) => patchSegment(i, { caption: { ...seg.caption, fr: e.target.value } })} placeholder="Description (FR)" className="rounded-xl" rows={2} />
              <Textarea value={seg.caption.en} onChange={(e) => patchSegment(i, { caption: { ...seg.caption, en: e.target.value } })} placeholder="Caption (EN)" className="rounded-xl" rows={2} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">الإيموجي / الرمز</Label>
                <Input value={seg.visual} onChange={(e) => patchSegment(i, { visual: e.target.value })} className="rounded-xl text-xl" />
              </div>
              <div>
                <Label className="text-xs">التدرج اللوني</Label>
                <Select value={seg.gradient} onValueChange={(v) => patchSegment(i, { gradient: v })}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {GRADIENTS.map((g) => (
                      <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        ))}
      </Card>

      {/* Mindmap */}
      <Card className="p-5 rounded-3xl space-y-3">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <Network className="size-5 text-primary" />
          الخريطة الذهنية
        </h2>
        <StepMindmap data={data} setData={setData} />
      </Card>

      {/* Quiz */}
      <Card className="p-5 rounded-3xl space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">أسئلة الكويز ({data.quiz.length})</h2>
          <Button type="button" size="sm" variant="outline" onClick={addQuestion} className="rounded-xl">
            <Plus className="size-4" /> سؤال
          </Button>
        </div>

        {data.quiz.map((q, i) => (
          <Card key={i} className="p-4 rounded-2xl bg-muted/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">سؤال #{i + 1}</span>
              <Button type="button" size="icon" variant="ghost" className="size-8 hover:text-destructive" onClick={() => removeQuestion(i)}>
                <Trash2 className="size-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <Input value={q.q.ar} onChange={(e) => patchQuestion(i, { q: { ...q.q, ar: e.target.value } })} placeholder={`السؤال (عربية) ${reqLang === 'ar' ? '*' : ''}`} className="rounded-xl" />
              <Input value={q.q.fr} onChange={(e) => patchQuestion(i, { q: { ...q.q, fr: e.target.value } })} placeholder={`Question (FR) ${reqLang === 'fr' ? '*' : ''}`} className="rounded-xl" />
              <Input value={q.q.en} onChange={(e) => patchQuestion(i, { q: { ...q.q, en: e.target.value } })} placeholder={`Question (EN) ${reqLang === 'en' ? '*' : ''}`} className="rounded-xl" />
            </div>

            <div className="space-y-2">
              <Label className="text-xs">الخيارات (اختر الإجابة الصحيحة)</Label>
              {q.options.map((opt, oi) => (
                <div key={oi} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`answer-${i}`}
                    checked={q.answer === oi}
                    onChange={() => patchQuestion(i, { answer: oi })}
                    className="size-4 accent-primary shrink-0"
                  />
                  <Input value={opt.ar} onChange={(e) => {
                    const next = [...q.options];
                    next[oi] = { ...opt, ar: e.target.value };
                    patchQuestion(i, { options: next });
                  }} placeholder={`AR ${reqLang === 'ar' ? '*' : ''}`} className="rounded-xl" />
                  <Input value={opt.fr} onChange={(e) => {
                    const next = [...q.options];
                    next[oi] = { ...opt, fr: e.target.value };
                    patchQuestion(i, { options: next });
                  }} placeholder={`FR ${reqLang === 'fr' ? '*' : ''}`} className="rounded-xl" />
                  <Input value={opt.en} onChange={(e) => {
                    const next = [...q.options];
                    next[oi] = { ...opt, en: e.target.value };
                    patchQuestion(i, { options: next });
                  }} placeholder={`EN ${reqLang === 'en' ? '*' : ''}`} className="rounded-xl" />
                </div>
              ))}
            </div>
          </Card>
        ))}
      </Card>

      <div className="flex items-center justify-end gap-2 sticky bottom-0 bg-background/95 backdrop-blur p-3 -mx-6 px-6 border-t border-border">
        <Button type="button" variant="ghost" onClick={onCancel} className="rounded-xl">إلغاء</Button>
        <Button type="submit" size="lg" className="rounded-2xl">حفظ الدرس</Button>
      </div>
    </form>
  );
}
