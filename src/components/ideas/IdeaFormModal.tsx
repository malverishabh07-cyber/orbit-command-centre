import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { IDEA_CATEGORY_META, type Idea, type IdeaCategory } from "@/types/orbit";
import { useOrbit } from "@/context/OrbitContext";

interface IdeaFormModalProps {
  open: boolean;
  onClose: () => void;
  editingIdea?: Idea | null;
}

const CATEGORIES = Object.keys(IDEA_CATEGORY_META) as IdeaCategory[];

export function IdeaFormModal({ open, onClose, editingIdea }: IdeaFormModalProps) {
  const { addIdea, updateIdea } = useOrbit();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IdeaCategory>("product");
  const [tagsText, setTagsText] = useState("");

  useEffect(() => {
    if (!open) return;
    if (editingIdea) {
      setTitle(editingIdea.title);
      setDescription(editingIdea.description);
      setCategory(editingIdea.category);
      setTagsText(editingIdea.tags.join(", "));
    } else {
      setTitle("");
      setDescription("");
      setCategory("product");
      setTagsText("");
    }
  }, [open, editingIdea]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (editingIdea) {
      updateIdea(editingIdea.id, { title, description, category, tags });
    } else {
      addIdea({ title, description, category, tags });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingIdea ? "Edit Idea Node" : "Capture Idea into Nebula"}
      subtitle="Draft raw concepts, tag them by constellation, and convert winners into orbiting projects."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="ida-title">Idea title</Label>
          <Input
            id="ida-title"
            required
            placeholder="e.g. Ambient soundscapes for deep work"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-black/30"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ida-desc">Description</Label>
          <Textarea
            id="ida-desc"
            rows={3}
            placeholder="Capture the spark while it's vivid..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-black/30"
          />
        </div>

        <div className="space-y-2">
          <Label>Category constellation</Label>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => {
              const meta = IDEA_CATEGORY_META[cat];
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                    active ? "scale-[1.02] text-foreground" : "border-border bg-white/[0.02] text-muted-foreground hover:text-foreground"
                  }`}
                  style={
                    active
                      ? {
                          borderColor: meta.border,
                          backgroundColor: meta.bg,
                        }
                      : undefined
                  }
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ida-tags">Tags (comma separated)</Label>
          <Input
            id="ida-tags"
            placeholder="e.g. audio, focus, prototype"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            className="bg-black/30"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
            {editingIdea ? "Save node" : "Capture idea"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
