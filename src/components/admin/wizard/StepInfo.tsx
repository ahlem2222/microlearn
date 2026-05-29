import { useRef } from "react";
import type { Lesson, Subject, Level } from "@/data/lessons";
import { GRADIENTS } from "@/data/lessons";
import { getRequiredLang } from "@/lib/i18n-utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImagePlus, Trash2, Microscope, Ruler, Languages, PenTool, Type, ScrollText } from "lucide-react";
import { toast } from "sonner";
import { IconRenderer } from "@/components/IconRenderer";

interface Props {
  data: Lesson;
  setData: React.Dispatch<React.SetStateAction<Lesson>>;
}

const ICON_PRESETS = ["Sparkles", "BookOpen", "Calculator", "Divide", "Microscope", "Globe", "Book", "Palette", "Music", "Lightbulb", "Rocket", "Star", "Video", "PlayCircle"];

const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_FORMATS = "image/jpeg,image/png,image/webp";

/** Subject-based default thumbnail paths */
export const SUBJECT_DEFAULT_THUMBNAILS: Record<string, string> = {
  science: "/images/science.png",
  math: "/images/math.png",
  history: "/images/history.png",
  french: "/images/languages.png",
  arabic: "/images/languages.png",
  english: "/images/languages.png",
};

/** Returns the thumbnail to display for a lesson: custom upload or subject default */
export function getLessonThumbnail(lesson: { thumbnail?: string; subject: string }): string {
  return lesson.thumbnail || SUBJECT_DEFAULT_THUMBNAILS[lesson.subject] || "/images/languages.png";
}

export function StepInfo({ data, setData }: Props) {
  const update = (patch: Partial<Lesson>) => setData((d) => ({ ...d, ...patch }));
  const updateTitle = (lang: "ar" | "fr" | "en", v: string) =>
    setData((d) => ({ ...d, title: { ...d.title, [lang]: v } }));
  const updateDesc = (lang: "ar" | "fr" | "en", v: string) =>
    setData((d) => ({ ...d, description: { ...d.description, [lang]: v } }));

  const fileInputRef = useRef<HTMLInputElement>(null);

  const reqLang = getRequiredLang(data.subject);

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_THUMBNAIL_SIZE) {
      toast.error("حجم الصورة يتجاوز 5 ميغابايت. اختر صورة أصغر.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("الصيغة غير مدعومة. استخدم JPG أو PNG أو WEBP.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      update({ thumbnail: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const removeThumbnail = () => {
    update({ thumbnail: undefined });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const displayedThumbnail = getLessonThumbnail(data);
  const hasCustomThumbnail = !!data.thumbnail;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">معلومات الدرس</h2>
        <p className="text-sm text-muted-foreground">
          العنوان بالعربية مطلوب. الترجمات اختيارية لكنها تُحسّن تجربة الطلاب.
        </p>
      </div>

      {/* Live preview card */}
      <div
        className={`relative rounded-3xl overflow-hidden shadow-xl`}
      >
        <img
          src={displayedThumbnail}
          alt="معاينة الدرس"
          className="w-full aspect-[16/9] object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 p-5 text-white">
          <div className="flex justify-center mb-1"><IconRenderer name={data.emoji || "Sparkles"} className="size-12 drop-shadow-md" /></div>
          <div className="font-bold text-xl">
            {data.title.ar || "عنوان الدرس..."}
          </div>
          <div className="text-sm opacity-90 mt-1">
            {data.description.ar || "وصف قصير للدرس"}
          </div>
        </div>
      </div>

      {/* Thumbnail upload */}
      <div className="space-y-2">
        <Label className="text-base font-bold flex items-center gap-2">
          <ImagePlus className="size-4 text-primary" />
          الصورة المصغرة (Thumbnail)
        </Label>
        <p className="text-xs text-muted-foreground">
          صورة تمثّل الدرس تظهر في الصفحة الرئيسية وتفاصيل الدرس. إذا لم ترفع صورة، ستُستخدم صورة افتراضية حسب المادة.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_FORMATS}
          className="hidden"
          onChange={handleThumbnailChange}
        />

        {hasCustomThumbnail ? (
          <div className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden border border-border shadow-sm">
              <img
                src={data.thumbnail}
                alt="صورة الدرس المصغرة"
                className="w-full aspect-[16/9] object-cover"
              />
              <div className="absolute top-2 end-2">
                <span className="px-2 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold shadow">
                  ✓ صورة مخصصة
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1 rounded-xl text-xs h-9"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus className="size-3.5 me-1" />
                تغيير الصورة
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="flex-1 rounded-xl text-xs h-9"
                onClick={removeThumbnail}
              >
                <Trash2 className="size-3.5 me-1" />
                إزالة
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="flex flex-col items-center justify-center gap-3 cursor-pointer py-8 border-2 border-dashed border-border rounded-2xl bg-card/50 hover:bg-muted/50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="size-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <ImagePlus className="size-7" />
            </div>
            <div className="text-center">
              <div className="text-sm font-bold text-foreground">انقر لاختيار صورة من جهازك</div>
              <div className="text-xs text-muted-foreground mt-1">JPG, PNG, WEBP (الحد الأقصى 5MB)</div>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] text-muted-foreground bg-muted px-2 py-1 rounded-full">
                الصورة الافتراضية الحالية: {data.subject === "science" ? "علوم" : data.subject === "math" ? "رياضيات" : data.subject === "history" ? "تاريخ" : "لغات"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Titles */}
      <div className="space-y-2">
        <Label className="text-base font-bold">
          العنوان 
        </Label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground">عربية {reqLang === 'ar' && <span className="text-destructive">*</span>}</Label>
            <Input
              value={data.title.ar}
              onChange={(e) => updateTitle("ar", e.target.value)}
              placeholder="مثلاً: الكسور الأساسية"
              className="rounded-xl h-11"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Français {reqLang === 'fr' && <span className="text-destructive">*</span>}</Label>
            <Input
              value={data.title.fr}
              onChange={(e) => updateTitle("fr", e.target.value)}
              placeholder="Les fractions"
              className="rounded-xl h-11"
              dir="ltr"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">English {reqLang === 'en' && <span className="text-destructive">*</span>}</Label>
            <Input
              value={data.title.en}
              onChange={(e) => updateTitle("en", e.target.value)}
              placeholder="Fractions"
              className="rounded-xl h-11"
              dir="ltr"
            />
          </div>
        </div>
      </div>

      {/* Descriptions */}
      <div className="space-y-2">
        <Label className="text-base font-bold">الوصف</Label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Textarea
            value={data.description.ar}
            onChange={(e) => updateDesc("ar", e.target.value)}
            placeholder="وصف قصير بالعربية"
            className="rounded-xl"
            rows={3}
          />
          <Textarea
            value={data.description.fr}
            onChange={(e) => updateDesc("fr", e.target.value)}
            placeholder="Description (FR)"
            className="rounded-xl"
            rows={3}
            dir="ltr"
          />
          <Textarea
            value={data.description.en}
            onChange={(e) => updateDesc("en", e.target.value)}
            placeholder="Description (EN)"
            className="rounded-xl"
            rows={3}
            dir="ltr"
          />
        </div>
      </div>

      {/* Meta */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <Label className="text-sm font-bold">المادة</Label>
          <Select
            value={data.subject}
            onValueChange={(v) => update({ subject: v as Subject })}
          >
            <SelectTrigger className="rounded-xl h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="math"><div className="flex items-center gap-2"><Ruler className="size-4" /> رياضيات</div></SelectItem>
              <SelectItem value="french"><div className="flex items-center gap-2"><Languages className="size-4" /> فرنسية</div></SelectItem>
              <SelectItem value="arabic"><div className="flex items-center gap-2"><PenTool className="size-4" /> عربية</div></SelectItem>
              <SelectItem value="english"><div className="flex items-center gap-2"><Type className="size-4" /> إنجليزية</div></SelectItem>
              <SelectItem value="science"><div className="flex items-center gap-2"><Microscope className="size-4" /> علوم</div></SelectItem>
              <SelectItem value="history"><div className="flex items-center gap-2"><ScrollText className="size-4" /> تاريخ</div></SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm font-bold">المستوى</Label>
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
            <SelectTrigger className="rounded-xl h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="primary">الابتدائي (5 سنوات)</SelectItem>
              <SelectItem value="middle">المتوسط (4 سنوات)</SelectItem>
              <SelectItem value="high">الثانوي (3 سنوات)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm font-bold">السنة الدراسية</Label>
          <Select
            value={data.grade?.toString() || "1"}
            onValueChange={(v) => update({ grade: Number(v) })}
          >
            <SelectTrigger className="rounded-xl h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from(
                {
                  length:
                    data.level === "primary" ? 5 : data.level === "middle" ? 4 : 3,
                },
                (_, i) => i + 1
              ).map((g) => (
                <SelectItem key={g} value={g.toString()}>
                  السنة {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm font-bold">المدة (دقيقة)</Label>
          <Input
            type="number"
            min={1}
            max={60}
            value={data.duration}
            onChange={(e) => update({ duration: Number(e.target.value) || 1 })}
            className="rounded-xl h-11"
          />
        </div>
      </div>

      {/* Icon picker */}
      <div>
        <Label className="text-sm font-bold mb-2 block">الأيقونة (Icon)</Label>
        <div className="flex items-center gap-2 flex-wrap">
          {ICON_PRESETS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => update({ emoji: e })}
              className={`size-12 rounded-2xl flex items-center justify-center border-2 transition ${
                data.emoji === e
                  ? "border-primary bg-primary/10 text-primary scale-110"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <IconRenderer name={e} className="size-6" />
            </button>
          ))}
          <div className="relative">
             <Input
               value={data.emoji}
               onChange={(e) => update({ emoji: e.target.value })}
               className="rounded-xl w-32 h-12 ps-10 text-xs"
               placeholder="اسم الأيقونة..."
               title="اكتب اسم أيقونة من Lucide"
             />
             <IconRenderer name={data.emoji || "HelpCircle"} className="absolute start-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Gradient picker */}
      <div>
        <Label className="text-sm font-bold mb-2 block">التدرج اللوني</Label>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {GRADIENTS.map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => update({ gradient: g.value })}
              className={`h-14 rounded-2xl bg-gradient-to-br ${g.value} transition shadow-sm ${
                data.gradient === g.value
                  ? "ring-4 ring-primary ring-offset-2 ring-offset-background scale-105"
                  : "hover:scale-105"
              }`}
              title={g.label}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

