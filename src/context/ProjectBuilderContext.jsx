import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useUserEngagement } from "./UserEngagementContext";
import {
  PROJECT_ROOMS,
  normalizeRoomName,
  sanitizeProjectName,
  sanitizeQuantity
} from "../utils/projectSharing";

const PROJECT_STORAGE_KEY = "starmarketing_project_v1";
const USER_PROJECTS_INDEX_KEY = "starmarketing_user_projects_v1";
const PENDING_PROJECT_ITEM_KEY = "starmarketing_pending_project_item_v1";
const PROJECT_VERSION = 1;

const DEFAULT_PROJECT = {
  version: PROJECT_VERSION,
  name: "My Home Project",
  items: []
};

function getStorageKeyForUser(userId) {
  return userId ? `${PROJECT_STORAGE_KEY}_${userId}` : PROJECT_STORAGE_KEY;
}

function readProjectStorage(userId) {
  if (typeof window === "undefined") return DEFAULT_PROJECT;
  try {
    const raw = window.localStorage.getItem(getStorageKeyForUser(userId));
    if (!raw) return DEFAULT_PROJECT;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || parsed.version !== PROJECT_VERSION) {
      return DEFAULT_PROJECT;
    }
    const items = Array.isArray(parsed.items)
      ? parsed.items
          .filter((item) => item && typeof item.productId === "string" && item.productId.trim())
          .map((item) => ({
            productId: item.productId.trim().slice(0, 80),
            room: normalizeRoomName(item.room),
            qty: sanitizeQuantity(item.qty)
          }))
      : [];
    return {
      version: PROJECT_VERSION,
      name: sanitizeProjectName(parsed.name),
      items
    };
  } catch {
    return DEFAULT_PROJECT;
  }
}

function syncUserProjectIndex(user, project) {
  if (typeof window === "undefined" || !user?.id) return;
  try {
    const raw = window.localStorage.getItem(USER_PROJECTS_INDEX_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const safeMap = map && typeof map === "object" && !Array.isArray(map) ? map : {};
    safeMap[user.id] = {
      userId: user.id,
      userName: user.name || "",
      userPhone: user.phone || "",
      userEmail: user.email || "",
      buyerType: user.buyerType || "Customer",
      city: user.city || "",
      projectName: sanitizeProjectName(project?.name),
      items: Array.isArray(project?.items) ? project.items : [],
      updatedAt: new Date().toISOString()
    };
    window.localStorage.setItem(USER_PROJECTS_INDEX_KEY, JSON.stringify(safeMap));
  } catch {
    // Ignore storage quota errors
  }
}

const ProjectBuilderContext = createContext(null);

export function ProjectBuilderProvider({ children }) {
  const { user } = useUserEngagement();
  const [project, setProject] = useState(() => readProjectStorage(user?.id));
  const [lastFeedback, setLastFeedback] = useState(null);

  // Switch active project when user logs in/out
  useEffect(() => {
    setProject(readProjectStorage(user?.id));
  }, [user?.id]);

  // Persist project & sync Admin user-projects index
  useEffect(() => {
    try {
      window.localStorage.setItem(getStorageKeyForUser(user?.id), JSON.stringify(project));
      if (user?.id) {
        syncUserProjectIndex(user, project);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [project, user]);

  useEffect(() => {
    if (!lastFeedback) return undefined;
    const timer = window.setTimeout(() => setLastFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [lastFeedback]);

  const setProjectName = useCallback((name) => {
    setProject((prev) => ({
      ...prev,
      name: String(name || "").slice(0, 80)
    }));
  }, []);

  const commitProjectName = useCallback((name) => {
    setProject((prev) => ({
      ...prev,
      name: sanitizeProjectName(name)
    }));
  }, []);

  const addToProject = useCallback((productId, room = "Unassigned", qty = 1, productName = "") => {
    if (!productId || typeof productId !== "string") return;
    const cleanId = productId.trim().slice(0, 80);
    const cleanRoom = normalizeRoomName(room);
    const cleanQty = sanitizeQuantity(qty);

    setProject((prev) => {
      const idx = prev.items.findIndex(
        (item) => item.productId === cleanId && item.room === cleanRoom
      );
      if (idx >= 0) {
        const nextItems = prev.items.map((item, i) =>
          i === idx ? { ...item, qty: sanitizeQuantity(item.qty + cleanQty) } : item
        );
        return { ...prev, items: nextItems };
      }
      return {
        ...prev,
        items: [...prev.items, { productId: cleanId, room: cleanRoom, qty: cleanQty }]
      };
    });

    setLastFeedback({
      productId: cleanId,
      room: cleanRoom,
      message: productName
        ? `Added ${productName} to your project (${cleanRoom})`
        : "Added to your project"
    });
  }, []);

  const updateItemQty = useCallback((productId, room, nextQty) => {
    const cleanRoom = normalizeRoomName(room);
    const qtyNum = Number(nextQty);
    if (!Number.isFinite(qtyNum) || qtyNum < 1) {
      setProject((prev) => ({
        ...prev,
        items: prev.items.filter(
          (item) => !(item.productId === productId && item.room === cleanRoom)
        )
      }));
      return;
    }
    const clamped = sanitizeQuantity(qtyNum);
    setProject((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.productId === productId && item.room === cleanRoom ? { ...item, qty: clamped } : item
      )
    }));
  }, []);

  const removeFromProject = useCallback((productId, room) => {
    const cleanRoom = normalizeRoomName(room);
    setProject((prev) => ({
      ...prev,
      items: prev.items.filter(
        (item) => !(item.productId === productId && item.room === cleanRoom)
      )
    }));
  }, []);

  const moveItemRoom = useCallback((productId, fromRoom, toRoom) => {
    const sourceRoom = normalizeRoomName(fromRoom);
    const targetRoom = normalizeRoomName(toRoom);
    if (sourceRoom === targetRoom) return;

    setProject((prev) => {
      const sourceItem = prev.items.find(
        (item) => item.productId === productId && item.room === sourceRoom
      );
      if (!sourceItem) return prev;

      const targetItem = prev.items.find(
        (item) => item.productId === productId && item.room === targetRoom
      );

      let nextItems;
      if (targetItem) {
        nextItems = prev.items
          .filter((item) => !(item.productId === productId && item.room === sourceRoom))
          .map((item) =>
            item.productId === productId && item.room === targetRoom
              ? { ...item, qty: sanitizeQuantity(item.qty + sourceItem.qty) }
              : item
          );
      } else {
        nextItems = prev.items.map((item) =>
          item.productId === productId && item.room === sourceRoom
            ? { ...item, room: targetRoom }
            : item
        );
      }
      return { ...prev, items: nextItems };
    });
  }, []);

  const clearProject = useCallback(() => {
    setProject({
      version: PROJECT_VERSION,
      name: "My Home Project",
      items: []
    });
  }, []);

  const importSharedProject = useCallback((sharedProject) => {
    if (!sharedProject || !Array.isArray(sharedProject.items)) return;
    setProject({
      version: PROJECT_VERSION,
      name: sanitizeProjectName(sharedProject.name),
      items: sharedProject.items.map((item) => ({
        productId: item.productId,
        room: normalizeRoomName(item.room),
        qty: sanitizeQuantity(item.qty)
      }))
    });
  }, []);

  const isInProject = useCallback(
    (productId) => project.items.some((item) => item.productId === productId),
    [project.items]
  );

  const getProductProjectQty = useCallback(
    (productId) =>
      project.items
        .filter((item) => item.productId === productId)
        .reduce((sum, item) => sum + item.qty, 0),
    [project.items]
  );

  const itemCount = project.items.length;
  const totalQuantity = useMemo(
    () => project.items.reduce((sum, item) => sum + item.qty, 0),
    [project.items]
  );

  const queuePendingProjectItem = useCallback((pending) => {
    if (typeof window === "undefined" || !pending?.productId) return;
    try {
      window.sessionStorage.setItem(PENDING_PROJECT_ITEM_KEY, JSON.stringify(pending));
    } catch {
      // Ignore storage error
    }
  }, []);

  // Automatically add pending item right after user logs in or signs up
  useEffect(() => {
    if (!user?.id || typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem(PENDING_PROJECT_ITEM_KEY);
      if (!raw) return;
      const pending = JSON.parse(raw);
      window.sessionStorage.removeItem(PENDING_PROJECT_ITEM_KEY);
      if (pending?.productId) {
        addToProject(pending.productId, pending.room || "Unassigned", pending.qty || 1, pending.productName || "");
      }
    } catch {
      // Ignore storage error
    }
  }, [user?.id, addToProject]);

  const value = useMemo(
    () => ({
      project,
      rooms: PROJECT_ROOMS,
      itemCount,
      totalQuantity,
      lastFeedback,
      setProjectName,
      commitProjectName,
      addToProject,
      queuePendingProjectItem,
      updateItemQty,
      removeFromProject,
      moveItemRoom,
      clearProject,
      importSharedProject,
      isInProject,
      getProductProjectQty
    }),
    [
      project,
      itemCount,
      totalQuantity,
      lastFeedback,
      setProjectName,
      commitProjectName,
      addToProject,
      queuePendingProjectItem,
      updateItemQty,
      removeFromProject,
      moveItemRoom,
      clearProject,
      importSharedProject,
      isInProject,
      getProductProjectQty
    ]
  );

  return <ProjectBuilderContext.Provider value={value}>{children}</ProjectBuilderContext.Provider>;
}

export function useProjectBuilder() {
  const ctx = useContext(ProjectBuilderContext);
  if (!ctx) throw new Error("useProjectBuilder must be used inside ProjectBuilderProvider");
  return ctx;
}
