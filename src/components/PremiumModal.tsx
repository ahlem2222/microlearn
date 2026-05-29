import { useTranslation } from "react-i18next";
import { Crown, Check, Sparkles } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { storage } from "@/lib/storage";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onActivated?: () => void;
}

export function PremiumModal({ open, onOpenChange, onActivated }: Props) {
  const { t } = useTranslation();
  const [plan, setPlan] = useState<"monthly" | "yearly">("yearly");
  const features = t("premium.features", { returnObjects: true }) as string[];

  const activate = () => {
    storage.setPremium(true);
    toast.success(t("premium.activated"));
    onOpenChange(false);
    onActivated?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-md p-0 overflow-hidden border-0">
        <div className="bg-gradient-to-br from-[var(--gold)] to-[var(--orange)] p-6 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-white/30 backdrop-blur flex items-center justify-center mb-3">
            <Crown className="size-9 text-white" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl text-white font-bold leading-tight">
              {t("premium.title")}
            </DialogTitle>
            <DialogDescription className="text-white/90 text-sm pt-1">
              {t("premium.description")}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-4">
          <ul className="space-y-2.5">
            {features.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Check className="size-5 text-[var(--mint)] shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => setPlan("monthly")}
              className={`rounded-2xl border-2 p-3 text-center transition ${
                plan === "monthly" ? "border-primary bg-primary/5" : "border-border"
              }`}
            >
              <div className="text-xs text-muted-foreground">{t("premium.monthly")}</div>
              <div className="font-bold text-lg">1000 {t("premium.currency")}</div>
              <div className="text-xs text-muted-foreground">{t("premium.perMonth")}</div>
            </button>
            <button
              onClick={() => setPlan("yearly")}
              className={`relative rounded-2xl border-2 p-3 text-center transition ${
                plan === "yearly" ? "border-primary bg-primary/5" : "border-border"
              }`}
            >
              <span className="absolute -top-2 start-1/2 -translate-x-1/2 bg-[var(--mint)] text-[var(--mint-foreground)] text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                {t("premium.save")}
              </span>
              <div className="text-xs text-muted-foreground">{t("premium.yearly")}</div>
              <div className="font-bold text-lg">10000 {t("premium.currency")}</div>
              <div className="text-xs text-muted-foreground">{t("premium.perYear")}</div>
            </button>
          </div>

          <Button onClick={activate} size="lg" className="w-full rounded-2xl h-12 text-base font-bold gap-2">
            <Sparkles className="size-5" />
            {t("premium.cta")}
          </Button>
          <button
            onClick={() => onOpenChange(false)}
            className="w-full text-sm text-muted-foreground hover:text-foreground"
          >
            {t("premium.cancel")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
