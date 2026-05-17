import React, { createContext, useContext, useReducer, useCallback } from "react";
import * as apiService from "../services/api";

// ── Initial State ─────────────────────────────────────────────────────────────
const initialState = {
  items: [],
  loading: false,
  error: null,
  apiStatus: "checking",   // "checking" | "online" | "offline"
  searchResult: null,
  stats: null,
  lastAction: null,
};

// ── Actions ───────────────────────────────────────────────────────────────────
export const A = {
  SET_LOADING:     "SET_LOADING",
  SET_ERROR:       "SET_ERROR",
  CLEAR_ERROR:     "CLEAR_ERROR",
  SET_ITEMS:       "SET_ITEMS",
  ADD_ITEM:        "ADD_ITEM",
  UPDATE_ITEM:     "UPDATE_ITEM",
  DELETE_ITEM:     "DELETE_ITEM",
  SET_SEARCH:      "SET_SEARCH",
  SET_API_STATUS:  "SET_API_STATUS",
  SET_STATS:       "SET_STATS",
  SET_LAST_ACTION: "SET_LAST_ACTION",
};

// ── Reducer ───────────────────────────────────────────────────────────────────
function reducer(state, { type, payload }) {
  switch (type) {
    case A.SET_LOADING:     return { ...state, loading: payload };
    case A.SET_ERROR:       return { ...state, error: payload, loading: false };
    case A.CLEAR_ERROR:     return { ...state, error: null };
    case A.SET_ITEMS:       return { ...state, items: payload, loading: false };
    case A.SET_API_STATUS:  return { ...state, apiStatus: payload };
    case A.SET_SEARCH:      return { ...state, searchResult: payload };
    case A.SET_STATS:       return { ...state, stats: payload };
    case A.SET_LAST_ACTION: return { ...state, lastAction: payload };

    case A.ADD_ITEM:
      return { ...state, items: [payload, ...state.items] };

    case A.UPDATE_ITEM:
      return {
        ...state,
        items: state.items.map((item) =>
          item.item_name.toLowerCase() === payload.item_name.toLowerCase()
            ? { ...item, location: payload.location, note: payload.note }
            : item
        ),
      };

    case A.DELETE_ITEM:
      return {
        ...state,
        items: state.items.filter(
          (item) => item.item_name.toLowerCase() !== payload.toLowerCase()
        ),
      };

    default:
      return state;
  }
}

// ── Context ───────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const checkApiHealth = useCallback(async () => {
    dispatch({ type: A.SET_API_STATUS, payload: "checking" });
    try {
      await apiService.checkHealth();
      dispatch({ type: A.SET_API_STATUS, payload: "online" });
      return true;
    } catch {
      dispatch({ type: A.SET_API_STATUS, payload: "offline" });
      return false;
    }
  }, []);

  const fetchAllItems = useCallback(async () => {
    dispatch({ type: A.SET_LOADING, payload: true });
    try {
      const res = await apiService.getAllItems();
      dispatch({ type: A.SET_ITEMS, payload: Array.isArray(res.data) ? res.data : [] });
    } catch (e) {
      dispatch({ type: A.SET_ERROR, payload: e.message });
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await apiService.getStats();
      dispatch({ type: A.SET_STATS, payload: res.data });
    } catch { /* silent */ }
  }, []);

  const addItem = useCallback(async (name, location, note = "") => {
    const res = await apiService.logItem(name.trim(), location.trim(), note.trim());
    const newItem = {
      item_name: name.trim(),
      location: location.trim(),
      note: note.trim(),
      timestamp: new Date().toISOString(),
      log_type: "manual",
      ...res.data,
    };
    dispatch({ type: A.ADD_ITEM, payload: newItem });
    dispatch({ type: A.SET_LAST_ACTION, payload: { type: "add", name } });
    return res.data;
  }, []);

  const searchItemByName = useCallback(async (name) => {
    const res = await apiService.searchItem(name);
    dispatch({ type: A.SET_SEARCH, payload: res.data });
    return res.data;
  }, []);

  const updateItemLocation = useCallback(async (name, location, note) => {
    const res = await apiService.updateItem(name, location, note);
    dispatch({ type: A.UPDATE_ITEM, payload: { item_name: name, location, note } });
    dispatch({ type: A.SET_LAST_ACTION, payload: { type: "update", name } });
    return res.data;
  }, []);

  const removeItem = useCallback(async (name) => {
    await apiService.deleteItem(name);
    dispatch({ type: A.DELETE_ITEM, payload: name });
    dispatch({ type: A.SET_LAST_ACTION, payload: { type: "delete", name } });
  }, []);

  const value = {
    ...state,
    checkApiHealth,
    fetchAllItems,
    fetchStats,
    addItem,
    searchItemByName,
    updateItemLocation,
    removeItem,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
