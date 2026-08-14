import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { UserResourceInput, UserResourceRow } from "@/hooks/use-web-directory";
import type { ResourceCategory } from "@/hooks/use-resources";
import { useT } from "@/i18n";

const NONE = "__none__";

export function WebsiteDialog({
  open,
  onOpenChange,
  categories,
  initial,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: ResourceCategory[];
  initial?: UserResourceRow | null;
  onSubmit: (values: UserResourceInput) => void;
}) {
  const t = useT();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [icon, setIcon] = useState("");
  const [category, setCategory] = useState(NONE);
  const [descEn, setDescEn] = useState("");
  const [descZh, setDescZh] = useState("");
  const [tags, setTags] = useState("");
  const [advanced, setAdvanced] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setUrl(initial?.url ?? "");
    setIcon(initial?.icon_url ?? "");
    setCategory(initial?.category_id ?? NONE);
    setDescEn(initial?.description_en ?? "");
    setDescZh(initial?.description_zh ?? "");
    setTags((initial?.tags ?? []).join(", "));
    setAdvanced(false);
  }, [open, initial]);

  const submit = () => {
    const trimmedUrl = url.trim();
    onSubmit({
      name: name.trim(),
      url: /^https?:\/\//i.test(trimmedUrl) ? trimmedUrl : `https://${trimmedUrl}`,
      icon_url: icon.trim() || null,
      category_id: category === NONE ? null : category,
      description_en: descEn.trim() || null,
      description_zh: descZh.trim() || null,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{initial ? t("wd.editSite") : t("wd.addWebsite")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="wd-name">{t("wd.name")}</Label>
            <Input id="wd-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="wd-url">{t("wd.url")}</Label>
            <Input
              id="wd-url"
              value={url}
              placeholder="https://example.com"
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>{t("wd.category")}</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>{t("wd.uncategorized")}</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="wd-icon">{t("wd.icon")}</Label>
            <Input id="wd-icon" value={icon} onChange={(e) => setIcon(e.target.value)} />
          </div>

          <button
            type="button"
            onClick={() => setAdvanced((v) => !v)}
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            {t("wd.advanced")}
          </button>

          {advanced ? (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="wd-en">{t("wd.descEn")}</Label>
                <Textarea id="wd-en" rows={2} value={descEn} onChange={(e) => setDescEn(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="wd-zh">{t("wd.descZh")}</Label>
                <Textarea id="wd-zh" rows={2} value={descZh} onChange={(e) => setDescZh(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="wd-tags">{t("wd.tags")}</Label>
                <Input id="wd-tags" value={tags} onChange={(e) => setTags(e.target.value)} />
              </div>
            </div>
          ) : null}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("wd.cancel")}
          </Button>
          <Button onClick={submit}>{t("wd.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
