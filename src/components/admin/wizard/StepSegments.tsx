import type { Lesson, LessonSegment } from "@/data/lessons";
import { GRADIENTS } from "@/data/lessons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, ArrowUp, ArrowDown, Film, Upload, Link as LinkIcon, Video } from "lucide-react";
import { toast } from "sonner";
import { useRef, useState } from "react";
import { getRequiredLang } from "@/lib/i18n-utils";
import { IconRenderer } from "@/components/IconRenderer";

interface Props {
  data: Lesson;
  setData: React.Dispatch<React.SetStateAction<Lesson>>;
}

export function StepSegments({ data, setData }: Props) {
  const reqLang = getRequiredLang(data.subject);

  const addSegment = () =>
    setData((d) => ({
      ...d,
      segments: [
        ...d.segments,
        {
          title: { ar: "", fr: "", en: "" },
          caption: { ar: "", fr: "", en: "" },
          visual: "Video",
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

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= data.segments.length) return;
    setData((d) => {
      const next = [...d.segments];
      [next[i], next[j]] = [next[j], next[i]];
      return { ...d, segments: next };
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-bold mb-1 flex items-center gap-2">
            <Film className="size-5 text-primary" />
            الفيديوهات القصيرة
          </h2>
          <p className="text-sm text-muted-foreground">
            أضف فيديوهات قصيرة (15-60 ثانية). يمكنك إضافة رابط YouTube/MP4 لكل فيديو.
          </p>
        </div>
        <Button type="button" onClick={addSegment} className="rounded-2xl">
          <Plus className="size-4" /> إضافة فيديو
        </Button>
      </div>

      {data.segments.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed border-border rounded-3xl">
          <div className="text-5xl mb-2">🎬</div>
          <p className="text-muted-foreground mb-3">لا توجد فيديوهات بعد</p>
          <Button type="button" onClick={addSegment} className="rounded-2xl">
            <Plus className="size-4" /> أضف الفيديو الأول
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {data.segments.map((seg, i) => (
          <Card key={i} className="rounded-2xl overflow-hidden border-border/60">
            <div
              className={`h-2 bg-gradient-to-l ${seg.gradient}`}
            />
            <div className="p-4 md:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={`size-10 rounded-xl bg-gradient-to-br ${seg.gradient} flex items-center justify-center text-xl shadow-sm`}
                  >
                    <IconRenderer name={seg.visual || "Video"} className="size-5 text-white drop-shadow-sm" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">فيديو #{i + 1}</div>
                    <div className="text-xs text-muted-foreground">
                      {seg.title.ar || "بدون عنوان"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8 rounded-lg"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    title="إلى الأعلى"
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8 rounded-lg"
                    onClick={() => move(i, 1)}
                    disabled={i === data.segments.length - 1}
                    title="إلى الأسفل"
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8 rounded-lg hover:text-destructive hover:bg-destructive/10"
                    onClick={() => removeSegment(i)}
                    title="حذف"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="pb-2">
                <Label className="text-xs mb-2 block font-bold">مصدر الفيديو</Label>
                <VideoUploader 
                  videoUrl={seg.videoUrl ?? ""} 
                  onChange={(url) => patchSegment(i, { videoUrl: url })} 
                  id={`seg-${i}`}
                />
              </div>

              {/* Segment thumbnail upload */}
              <div className="pb-2">
                <Label className="text-xs mb-2 block font-bold">صورة خلفية الفيديو (اختياري)</Label>
                <p className="text-[11px] text-muted-foreground mb-2">
                  إذا لم ترفع صورة، ستُستخدم صورة الدرس الرئيسية.
                </p>
                <SegmentThumbnailUploader
                  thumbnailUrl={seg.thumbnailUrl}
                  onChange={(url) => patchSegment(i, { thumbnailUrl: url })}
                  id={`seg-thumb-${i}`}
                />
              </div>

              <div>
                <Label className="text-xs">العنوان</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <Input
                    value={seg.title.ar}
                    onChange={(e) => patchSegment(i, { title: { ...seg.title, ar: e.target.value } })}
                    placeholder={`بالعربية ${reqLang === 'ar' ? '*' : ''}`}
                    className="rounded-xl"
                  />
                  <Input
                    value={seg.title.fr}
                    onChange={(e) => patchSegment(i, { title: { ...seg.title, fr: e.target.value } })}
                    placeholder={`FR ${reqLang === 'fr' ? '*' : ''}`}
                    className="rounded-xl"
                    dir="ltr"
                  />
                  <Input
                    value={seg.title.en}
                    onChange={(e) => patchSegment(i, { title: { ...seg.title, en: e.target.value } })}
                    placeholder={`EN ${reqLang === 'en' ? '*' : ''}`}
                    className="rounded-xl"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs">الشرح</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <Textarea
                    value={seg.caption.ar}
                    onChange={(e) => patchSegment(i, { caption: { ...seg.caption, ar: e.target.value } })}
                    placeholder="الشرح بالعربية"
                    className="rounded-xl"
                    rows={2}
                  />
                  <Textarea
                    value={seg.caption.fr}
                    onChange={(e) => patchSegment(i, { caption: { ...seg.caption, fr: e.target.value } })}
                    placeholder="Description (FR)"
                    className="rounded-xl"
                    rows={2}
                    dir="ltr"
                  />
                  <Textarea
                    value={seg.caption.en}
                    onChange={(e) => patchSegment(i, { caption: { ...seg.caption, en: e.target.value } })}
                    placeholder="Caption (EN)"
                    className="rounded-xl"
                    rows={2}
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs mb-1 block">الأيقونة (Icon)</Label>
                  <div className="relative">
                    <Input
                      value={seg.visual}
                      onChange={(e) => patchSegment(i, { visual: e.target.value })}
                      className="rounded-xl ps-9"
                      placeholder="اسم الأيقونة..."
                    />
                    <IconRenderer name={seg.visual || "HelpCircle"} className="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  </div>
                </div>
                <div>
                  <Label className="text-xs">التدرج اللوني</Label>
                  <Select
                    value={seg.gradient}
                    onValueChange={(v) => patchSegment(i, { gradient: v })}
                  >
                    <SelectTrigger className="rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {GRADIENTS.map((g) => (
                        <SelectItem key={g.value} value={g.value}>
                          {g.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function VideoUploader({ videoUrl, onChange, id }: { videoUrl: string; onChange: (url: string) => void; id: string }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileData, setFileData] = useState<{name: string, size: string} | null>(null);

  const isLocal = videoUrl.startsWith("blob:") || videoUrl.startsWith("data:");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024 * 1024) {
      toast.error("حجم الفيديو يتجاوز 500 ميغابايت. يرجى اختيار فيديو أصغر.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const url = URL.createObjectURL(file);
    onChange(url);
    setFileData({
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + " MB"
    });
  };

  return (
    <Tabs defaultValue={isLocal ? "upload" : "link"} className="w-full" dir="rtl">
      <TabsList className="grid w-full grid-cols-2 mb-3 h-auto p-1 bg-muted/50 rounded-xl">
        <TabsTrigger value="link" className="py-2.5 text-xs gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
          <LinkIcon className="size-4" />
          رابط خارجي
        </TabsTrigger>
        <TabsTrigger value="upload" className="py-2.5 text-xs gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
          <Upload className="size-4" />
          رفع ملف
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="link" className="mt-0">
        <Input
          value={(!isLocal && videoUrl) ? videoUrl : ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://youtube.com/watch?v=..."
          className="rounded-xl bg-card border-border shadow-sm h-11"
          dir="ltr"
        />
      </TabsContent>
      
      <TabsContent value="upload" className="mt-0">
        <div className="border-2 border-dashed border-border rounded-xl p-4 text-center bg-card/50 transition">
          <input
            type="file"
            accept="video/mp4,video/webm,video/quicktime,video/*"
            capture="environment"
            className="hidden"
            id={`video-upload-${id}`}
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          
          {isLocal && videoUrl ? (
            <div className="space-y-3">
              <div className="rounded-xl overflow-hidden bg-black/5 border border-border">
                <video 
                  src={videoUrl} 
                  controls 
                  className="w-full max-h-48 object-contain"
                />
              </div>
              <div className="flex justify-between items-center bg-background p-2 px-3 rounded-lg border border-border shadow-sm text-xs text-muted-foreground">
                <span className="truncate flex-1 text-right font-medium text-foreground mr-2">{fileData?.name || "فيديو محلي"}</span>
                <span className="font-mono bg-muted px-2 py-1 rounded-md" dir="ltr">{fileData?.size}</span>
              </div>
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  className="w-full text-xs rounded-xl h-9"
                  onClick={() => fileInputRef.current?.click()}
                >
                  تغيير الفيديو
                </Button>
                <Button 
                  type="button" 
                  variant="destructive" 
                  size="sm" 
                  className="w-full text-xs rounded-xl h-9"
                  onClick={() => {
                    onChange("");
                    setFileData(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  إزالة
                </Button>
              </div>
            </div>
          ) : (
            <div 
              className="flex flex-col items-center justify-center gap-3 cursor-pointer py-6 hover:bg-muted/50 rounded-xl transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                <Video className="size-6" />
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">انقر لاختيار فيديو أو تصويره</div>
                <div className="text-xs text-muted-foreground mt-1">MP4, WebM, MOV (الحد الأقصى 500MB)</div>
              </div>
              <Button type="button" size="sm" variant="secondary" className="rounded-full mt-2 pointer-events-none">
                استعراض الملفات
              </Button>
            </div>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}

function SegmentThumbnailUploader({ thumbnailUrl, onChange, id }: { thumbnailUrl?: string; onChange: (url: string | undefined) => void; id: string }) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم الصورة يتجاوز 5 ميغابايت.");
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
      onChange(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        id={`thumb-upload-${id}`}
        onChange={handleFileChange}
      />

      {thumbnailUrl ? (
        <div className="space-y-2">
          <div className="relative rounded-xl overflow-hidden border border-border">
            <img
              src={thumbnailUrl}
              alt="صورة خلفية الفيديو"
              className="w-full aspect-[16/9] object-cover"
            />
            <div className="absolute top-2 end-2">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[9px] font-bold shadow">
                ✓ مخصصة
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-1 rounded-xl text-xs h-8"
              onClick={() => fileInputRef.current?.click()}
            >
              تغيير
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="flex-1 rounded-xl text-xs h-8"
              onClick={() => {
                onChange(undefined);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
            >
              إزالة
            </Button>
          </div>
        </div>
      ) : (
        <div
          className="flex items-center gap-3 cursor-pointer py-3 px-4 border border-dashed border-border rounded-xl bg-card/50 hover:bg-muted/50 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Upload className="size-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-foreground">رفع صورة خلفية</div>
            <div className="text-[10px] text-muted-foreground">JPG, PNG, WEBP (5MB)</div>
          </div>
        </div>
      )}
    </div>
  );
}
