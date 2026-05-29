import type { Lesson, QuizQuestion } from "@/data/lessons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, HelpCircle, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { getRequiredLang } from "@/lib/i18n-utils";

interface Props {
  data: Lesson;
  setData: React.Dispatch<React.SetStateAction<Lesson>>;
}

export function StepQuiz({ data, setData }: Props) {
  const reqLang = getRequiredLang(data.subject);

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
    setData((d) => ({
      ...d,
      quiz: d.quiz.map((q, idx) => (idx === i ? { ...q, ...patch } : q)),
    }));

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-bold mb-1 flex items-center gap-2">
            <HelpCircle className="size-5 text-primary" />
            أسئلة الكويز
          </h2>
          <p className="text-sm text-muted-foreground">
            اكتب أسئلة اختيار من متعدد. اضغط الدائرة بجانب الإجابة الصحيحة.
          </p>
        </div>
        <Button type="button" onClick={addQuestion} className="rounded-2xl">
          <Plus className="size-4" /> إضافة سؤال
        </Button>
      </div>

      {data.quiz.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed border-border rounded-3xl">
          <div className="text-5xl mb-2">❓</div>
          <p className="text-muted-foreground mb-3">لا توجد أسئلة بعد</p>
          <Button type="button" onClick={addQuestion} className="rounded-2xl">
            <Plus className="size-4" /> أضف السؤال الأول
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {data.quiz.map((q, i) => (
          <Card key={i} className="rounded-2xl p-4 md:p-5 space-y-4 border-border/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="size-9 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center">
                  {i + 1}
                </div>
                <span className="text-sm font-bold">سؤال #{i + 1}</span>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-8 rounded-lg hover:text-destructive hover:bg-destructive/10"
                onClick={() => removeQuestion(i)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>

            <div>
              <Label className="text-xs">نص السؤال</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <Input
                  value={q.q.ar}
                  onChange={(e) => patchQuestion(i, { q: { ...q.q, ar: e.target.value } })}
                  placeholder={`السؤال (عربية) ${reqLang === 'ar' ? '*' : ''}`}
                  className="rounded-xl"
                />
                <Input
                  value={q.q.fr}
                  onChange={(e) => patchQuestion(i, { q: { ...q.q, fr: e.target.value } })}
                  placeholder={`Question (FR) ${reqLang === 'fr' ? '*' : ''}`}
                  className="rounded-xl"
                  dir="ltr"
                />
                <Input
                  value={q.q.en}
                  onChange={(e) => patchQuestion(i, { q: { ...q.q, en: e.target.value } })}
                  placeholder={`Question (EN) ${reqLang === 'en' ? '*' : ''}`}
                  className="rounded-xl"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">الخيارات (اختر الصحيحة بالنقر)</Label>
              {q.options.map((opt, oi) => {
                const isAnswer = q.answer === oi;
                return (
                  <div
                    key={oi}
                    className={cn(
                      "rounded-xl p-2 border-2 transition",
                      isAnswer ? "border-emerald-500 bg-emerald-500/5" : "border-border",
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <button
                        type="button"
                        onClick={() => patchQuestion(i, { answer: oi })}
                        className={cn(
                          "size-7 rounded-full border-2 flex items-center justify-center transition shrink-0",
                          isAnswer
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-border hover:border-primary",
                        )}
                        title="اختر كإجابة صحيحة"
                      >
                        {isAnswer && <Check className="size-4" />}
                      </button>
                      <span className="text-xs font-bold text-muted-foreground">
                        خيار {oi + 1}
                        {isAnswer && (
                          <span className="text-emerald-600 ms-2">✓ الإجابة الصحيحة</span>
                        )}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 ps-9">
                      <Input
                        value={opt.ar}
                        onChange={(e) => {
                          const next = [...q.options];
                          next[oi] = { ...opt, ar: e.target.value };
                          patchQuestion(i, { options: next });
                        }}
                        placeholder={`عربية ${reqLang === 'ar' ? '*' : ''}`}
                        className="rounded-lg h-9"
                      />
                      <Input
                        value={opt.fr}
                        onChange={(e) => {
                          const next = [...q.options];
                          next[oi] = { ...opt, fr: e.target.value };
                          patchQuestion(i, { options: next });
                        }}
                        placeholder={`FR ${reqLang === 'fr' ? '*' : ''}`}
                        className="rounded-lg h-9"
                        dir="ltr"
                      />
                      <Input
                        value={opt.en}
                        onChange={(e) => {
                          const next = [...q.options];
                          next[oi] = { ...opt, en: e.target.value };
                          patchQuestion(i, { options: next });
                        }}
                        placeholder={`EN ${reqLang === 'en' ? '*' : ''}`}
                        className="rounded-lg h-9"
                        dir="ltr"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
