import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Mission, MissionPriority } from "@/types/orbit";
import { useOrbit } from "@/context/OrbitContext";
import { todayKey } from "@/utils/storage";

interface MissionFormModalProps {
  open: boolean;
  onClose: () => void;
  editingMission?: Mission | null;
  defaultProjectId?: string | null;
}

export function MissionFormModal({
  open,
  onClose,
  editingMission,
  defaultProjectId = null,
}: MissionFormModalProps) {
  const { data, addMission, updateMission } = useOrbit();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<MissionPriority>("medium");
  const [dueDate, setDueDate] = useState(todayKey());
  const [projectId, setProjectId] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    if (editingMission) {
      setTitle(editingMission.title);
      setDescription(editingMission.description);
      setPriority(editingMission.priority);
      setDueDate(editingMission.dueDate);
      setProjectId(editingMission.projectId ?? "");
    } else {
      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueDate(todayKey());
      setProjectId(defaultProjectId ?? "");
    }
  }, [open, editingMission, defaultProjectId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingMission) {
      updateMission(editingMission.id, {
        title,
        description,
        priority,
        dueDate,
        projectId: projectId || null,
      });
    } else {
      addMission({
        title,
        description,
        priority,
        dueDate,
        projectId: projectId || null,
      });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingMission ? "Edit Mission" : "Queue New Mission"}
      subtitle="Assign priority, target date, and link to any project in your universe."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="msn-title">Mission title</Label>
          <Input
            id="msn-title"
            required
            placeholder="e.g. Finalize telemetry API contract"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-black/30"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="msn-desc">Notes</Label>
          <Textarea
            id="msn-desc"
            rows={2}
            placeholder="Optional context, acceptance criteria, or links..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-black/30"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="msn-priority">Priority</Label>
            <select
              id="msn-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as MissionPriority)}
              className="flex h-10 w-full rounded-md border border-input bg-[#0b101d] px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="msn-date">Due date</Label>
            <Input
              id="msn-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="bg-[#0b101d] [color-scheme:dark]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="msn-project">Associated project</Label>
          <select
            id="msn-project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-[#0b101d] px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">No project (standalone)</option>
            {data.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
            {editingMission ? "Save mission" : "Launch mission"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
