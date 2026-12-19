import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PLANET_PALETTE, type Project, type ProjectStatus } from "@/types/orbit";
import { useOrbit } from "@/context/OrbitContext";

interface ProjectFormModalProps {
  open: boolean;
  onClose: () => void;
  editingProject?: Project | null;
}

const CATEGORIES = ["Engineering", "Design", "Product", "Research", "Analytics", "Growth", "Personal"];

export function ProjectFormModal({ open, onClose, editingProject }: ProjectFormModalProps) {
  const { addProject, updateProject } = useOrbit();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Product");
  const [progress, setProgress] = useState(15);
  const [color, setColor] = useState(PLANET_PALETTE[0]!);
  const [status, setStatus] = useState<ProjectStatus>("active");
  const [hasRing, setHasRing] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setName(editingProject.name);
      setDescription(editingProject.description);
      setCategory(editingProject.category);
      setProgress(editingProject.progress);
      setColor(editingProject.color);
      setStatus(editingProject.status);
      setHasRing(Boolean(editingProject.hasRing));
    } else {
      setName("");
      setDescription("");
      setCategory("Product");
      setProgress(15);
      setColor(PLANET_PALETTE[Math.floor(Math.random() * PLANET_PALETTE.length)] ?? "#a855f7");
      setStatus("active");
      setHasRing(false);
    }
  }, [open, editingProject]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingProject) {
      updateProject(editingProject.id, {
        name,
        description,
        category,
        progress,
        color,
        status,
        hasRing,
      });
    } else {
      addProject({
        name,
        description,
        category,
        progress,
        color,
        status,
        hasRing,
      });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingProject ? "Edit Project Planet" : "Launch New Project"}
      subtitle="Every project orbits your command core with its own colour, ring, and progress arc."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="prj-name">Project name</Label>
          <Input
            id="prj-name"
            required
            placeholder="e.g. Orion Mobile App"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-black/30"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prj-desc">Description</Label>
          <Textarea
            id="prj-desc"
            rows={2}
            placeholder="What milestone or mission does this planet represent?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-black/30"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="prj-cat">Category</Label>
            <select
              id="prj-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-[#0b101d] px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prj-status">Status</Label>
            <select
              id="prj-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="flex h-10 w-full rounded-md border border-input bg-[#0b101d] px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="prj-progress">Progress</Label>
            <span className="text-xs font-semibold text-foreground tabular-nums">{progress}%</span>
          </div>
          <input
            id="prj-progress"
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="w-full cursor-pointer accent-purple-500"
          />
        </div>

        <div className="space-y-2">
          <Label>Planet colour</Label>
          <div className="flex flex-wrap items-center gap-2.5">
            {PLANET_PALETTE.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Select colour ${hex}`}
                onClick={() => setColor(hex)}
                className={`size-8 rounded-full border-2 transition-transform hover:scale-110 ${
                  color === hex ? "scale-110 border-white shadow-[0_0_16px_rgba(255,255,255,0.45)]" : "border-transparent"
                }`}
                style={{
                  background: `radial-gradient(circle at 32% 30%, #ffffff, ${hex} 40%, #090c17 100%)`,
                }}
              />
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={hasRing}
            onChange={(e) => setHasRing(e.target.checked)}
            className="size-4 rounded border-border accent-purple-500"
          />
          <span>Add planetary orbital ring</span>
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
            {editingProject ? "Save changes" : "Launch planet"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
