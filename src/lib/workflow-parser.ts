export interface ParsedWorkflow {
  nodeCount: number;
  requiredNodes: string[];
  formattedJson: string;
}

/** Parse ComfyUI UI-format or API-format workflow JSON and extract node types. */
export function parseComfyWorkflow(raw: string): ParsedWorkflow {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("无效的 JSON 格式");
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("工作流必须是 JSON 对象");
  }

  const obj = data as Record<string, unknown>;
  const nodeTypes = new Set<string>();
  let nodeCount = 0;

  // UI workflow format: { nodes: [{ type: "..." }, ...] }
  if (Array.isArray(obj.nodes)) {
    for (const item of obj.nodes) {
      if (item && typeof item === "object") {
        nodeCount += 1;
        const type = (item as Record<string, unknown>).type;
        if (typeof type === "string" && type.trim()) {
          nodeTypes.add(type.trim());
        }
      }
    }
  } else {
    // API prompt format: { "1": { class_type: "..." }, ... }
    for (const val of Object.values(obj)) {
      if (val && typeof val === "object" && "class_type" in val) {
        nodeCount += 1;
        const cls = (val as Record<string, unknown>).class_type;
        if (typeof cls === "string" && cls.trim()) {
          nodeTypes.add(cls.trim());
        }
      }
    }
  }

  if (nodeCount === 0) {
    throw new Error("未检测到 ComfyUI 节点（需包含 nodes 数组或 class_type 字段）");
  }

  return {
    nodeCount,
    requiredNodes: Array.from(nodeTypes).sort(),
    formattedJson: JSON.stringify(obj, null, 2),
  };
}
