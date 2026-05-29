import { useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Network, Upload, FileType2, Plus, Trash2, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { Lesson, MindmapData } from "@/data/lessons";

interface Props {
  data: Lesson;
  setData: React.Dispatch<React.SetStateAction<Lesson>>;
}

export function StepMindmap({ data, setData }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileData, setFileData] = useState<{ name: string, size: string } | null>(null);

  const mm = data.mindmap || { type: "custom", customData: { centralNode: "", branches: [] } };

  const update = (patch: Partial<MindmapData>) => {
    setData((prev) => ({
      ...prev,
      mindmap: {
        ...(prev.mindmap || { type: "custom" as const, customData: { centralNode: "", branches: [] } }),
        ...patch,
      },
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      toast.error("حجم الملف يتجاوز 20 ميغابايت.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const isPdf = file.type === "application/pdf";
    const type = isPdf ? "pdf" : "image";
    const url = URL.createObjectURL(file);
    
    update({ type, url });
    setFileData({
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
    });
  };

  const setCustomData = (patch: Partial<{ centralNode: string, branches: string[] }>) => {
    const nextCustom = { ...(mm.customData || { centralNode: "", branches: [] }), ...patch };
    update({ type: "custom", customData: nextCustom });
  };

  const addBranch = () => {
    const branches = mm.customData?.branches || [];
    setCustomData({ branches: [...branches, ""] });
  };

  const updateBranch = (index: number, val: string) => {
    const branches = [...(mm.customData?.branches || [])];
    branches[index] = val;
    setCustomData({ branches });
  };

  const removeBranch = (index: number) => {
    const branches = [...(mm.customData?.branches || [])];
    branches.splice(index, 1);
    setCustomData({ branches });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold mb-1 flex items-center gap-2">
            <Network className="size-5 text-primary" />
            الخريطة الذهنية
          </h2>
          <p className="text-sm text-muted-foreground">
            أضف خريطة ذهنية لمساعدة الطلاب على تذكر المفاهيم الأساسية (خطوة اختيارية).
          </p>
        </div>
      </div>

      <div>
        <Label className="text-xs mb-2 block">عنوان الخريطة (اختياري)</Label>
        <Input
          value={mm.title || ""}
          onChange={(e) => update({ title: e.target.value })}
          placeholder="مثال: ملخص أنواع الكسور"
          className="rounded-xl h-11"
        />
      </div>

      <Tabs 
        value={mm.type} 
        onValueChange={(v) => update({ type: v as any })} 
        className="w-full" 
        dir="rtl"
      >
        <TabsList className="grid w-full grid-cols-3 mb-6 h-auto p-1.5 bg-muted/50 rounded-xl">
          <TabsTrigger value="image" className="py-2.5 text-xs gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <ImageIcon className="size-4" />
            <span className="hidden sm:inline">صورة</span>
          </TabsTrigger>
          <TabsTrigger value="pdf" className="py-2.5 text-xs gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <FileType2 className="size-4" />
            <span className="hidden sm:inline">ملف PDF</span>
          </TabsTrigger>
          <TabsTrigger value="custom" className="py-2.5 text-xs gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Network className="size-4" />
            <span className="hidden sm:inline">إنشاء خريطة</span>
          </TabsTrigger>
        </TabsList>

        {/* Upload Image / PDF shared UI */}
        <TabsContent value="image" className="mt-0">
          <UploadSection 
            accept="image/jpeg,image/png,image/svg+xml,image/webp" 
            label="اختر صورة للخريطة الذهنية" 
            icon={<ImageIcon className="size-8" />} 
            mm={mm} fileData={fileData} fileInputRef={fileInputRef} handleFileChange={handleFileChange} update={update} setFileData={setFileData} 
          />
        </TabsContent>
        <TabsContent value="pdf" className="mt-0">
          <UploadSection 
            accept="application/pdf" 
            label="اختر ملف PDF للخريطة الذهنية" 
            icon={<FileType2 className="size-8" />} 
            mm={mm} fileData={fileData} fileInputRef={fileInputRef} handleFileChange={handleFileChange} update={update} setFileData={setFileData} 
          />
        </TabsContent>

        {/* Custom Map Builder */}
        <TabsContent value="custom" className="mt-0 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-xs mb-1.5 block">الفكرة الرئيسية (المركز)</Label>
                <Input
                  value={mm.customData?.centralNode || ""}
                  onChange={(e) => setCustomData({ centralNode: e.target.value })}
                  placeholder="الفكرة الأساسية"
                  className="rounded-xl font-bold text-center h-11"
                />
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-xs">التفرعات</Label>
                  <Button type="button" size="sm" variant="ghost" onClick={addBranch} className="h-7 text-xs rounded-lg px-2">
                    <Plus className="size-3 ml-1" /> إضافة تفرع
                  </Button>
                </div>
                
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {(mm.customData?.branches || []).map((branch, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="size-6 shrink-0 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                        {i + 1}
                      </div>
                      <Input
                        value={branch}
                        onChange={(e) => updateBranch(i, e.target.value)}
                        placeholder={`تفرع ${i + 1}`}
                        className="rounded-lg h-9 text-sm"
                      />
                      <Button type="button" size="icon" variant="ghost" className="size-9 rounded-lg hover:text-destructive shrink-0" onClick={() => removeBranch(i)}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ))}
                  {(!mm.customData?.branches || mm.customData.branches.length === 0) && (
                    <div className="text-xs text-muted-foreground text-center py-4 border border-dashed border-border rounded-lg">
                      أضف التفرعات للمحور الرئيسي
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Live Preview of Custom Map */}
            <div className="bg-muted/30 rounded-2xl p-4 border border-border min-h-[300px] flex items-center justify-center relative overflow-hidden">
              <div className="absolute top-2 right-2 text-[10px] text-muted-foreground uppercase font-bold tracking-widest bg-background/50 px-2 py-1 rounded-md backdrop-blur-sm">Live Preview</div>
              
              {!mm.customData?.centralNode && (!mm.customData?.branches || mm.customData.branches.length === 0) ? (
                <div className="text-sm text-muted-foreground text-center">أدخل الفكرة الرئيسية لرؤية المعاينة</div>
              ) : (
                <div className="relative w-full max-w-sm flex flex-col items-center gap-8 py-8">
                  {/* Central Node */}
                  <div className="z-10 bg-primary text-primary-foreground font-bold px-6 py-3 rounded-2xl shadow-lg border-2 border-primary-foreground/20 text-center min-w-[120px] max-w-[200px]">
                    {mm.customData?.centralNode || "المركز"}
                  </div>
                  
                  {/* Branches */}
                  {mm.customData?.branches && mm.customData.branches.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-4 w-full relative z-10">
                      {mm.customData.branches.map((b, i) => (
                        <div key={i} className="bg-card text-card-foreground text-sm font-medium px-4 py-2 rounded-xl shadow-sm border border-border text-center max-w-[140px] relative">
                          {/* Connector lines - simplified CSS approach */}
                          <div className="absolute -top-6 left-1/2 w-px h-6 bg-border -translate-x-1/2"></div>
                          {b || "..."}
                        </div>
                      ))}
                      {/* Top connector bar connecting all branches */}
                      <div className="absolute -top-6 left-8 right-8 h-px bg-border"></div>
                      {/* Vertical line from central node to the bar */}
                      <div className="absolute -top-[32px] left-1/2 w-px h-8 bg-border -translate-x-1/2"></div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function UploadSection({ 
  accept, label, icon, mm, fileData, fileInputRef, handleFileChange, update, setFileData 
}: { 
  accept: string, label: string, icon: React.ReactNode, mm: MindmapData, fileData: any, fileInputRef: any, handleFileChange: any, update: any, setFileData: any 
}) {
  const isSelected = mm.url && mm.type === (accept.includes("pdf") ? "pdf" : "image");

  return (
    <div className="border-2 border-dashed border-border rounded-xl p-6 text-center bg-card/50 transition">
      <input
        type="file"
        accept={accept}
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      
      {isSelected ? (
        <div className="space-y-4 max-w-lg mx-auto">
          <div className="rounded-xl overflow-hidden bg-black/5 border border-border flex items-center justify-center p-2">
            {mm.type === "image" ? (
              <img src={mm.url} alt="Mindmap" className="max-h-64 object-contain rounded-lg" />
            ) : (
              <div className="flex flex-col items-center gap-3 py-8 text-primary">
                <FileType2 className="size-16 opacity-80" />
                <span className="font-bold text-sm bg-primary/10 px-3 py-1 rounded-full">PDF جاهز</span>
              </div>
            )}
          </div>
          <div className="flex justify-between items-center bg-background p-2 px-3 rounded-lg border border-border shadow-sm text-xs text-muted-foreground">
            <div className="flex items-center gap-2 truncate">
              <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
              <span className="truncate flex-1 text-right font-medium text-foreground">{fileData?.name || "ملف مرفوع"}</span>
            </div>
            {fileData?.size && <span className="font-mono bg-muted px-2 py-1 rounded-md shrink-0" dir="ltr">{fileData.size}</span>}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" className="w-full text-xs rounded-xl h-10" onClick={() => fileInputRef.current?.click()}>
              تغيير الملف
            </Button>
            <Button type="button" variant="destructive" size="sm" className="w-full text-xs rounded-xl h-10" onClick={() => {
              update({ url: undefined });
              setFileData(null);
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}>
              إزالة
            </Button>
          </div>
        </div>
      ) : (
        <div 
          className="flex flex-col items-center justify-center gap-3 cursor-pointer py-10 hover:bg-muted/50 rounded-xl transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            {icon}
          </div>
          <div>
            <div className="text-sm font-bold text-foreground">{label}</div>
            <div className="text-xs text-muted-foreground mt-1">الحد الأقصى 20 ميغابايت</div>
          </div>
          <Button type="button" size="sm" variant="secondary" className="rounded-full mt-2 pointer-events-none px-6">
            استعراض الملفات
          </Button>
        </div>
      )}
    </div>
  );
}
