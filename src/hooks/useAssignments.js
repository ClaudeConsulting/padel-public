import { useState, useCallback, useRef } from "react";
import { db, isConfigured } from "../firebase";
import { doc, onSnapshot, setDoc, getDoc } from "firebase/firestore";

function monthDocId(year, month) {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

export function useAssignments() {
  const [assignments, setAssignments] = useState({});
  const unsubRef = useRef(null);

  const subscribeMonth = useCallback((year, month) => {
    // Clean up previous listener
    if (unsubRef.current) unsubRef.current();
    unsubRef.current = null;

    if (!isConfigured) {
      return () => {};
    }

    // Single document per month — 1 read instead of 30
    const docId = monthDocId(year, month);
    const unsub = onSnapshot(doc(db, "assignments", docId), (snap) => {
      if (snap.exists()) {
        setAssignments(snap.data().days || {});
      } else {
        setAssignments({});
      }
    });

    unsubRef.current = unsub;
    return () => unsub();
  }, []);

  const addMember = useCallback(async (key, member) => {
    // key is like "2026-04-15", extract month doc
    const [y, m] = key.split("-").map(Number);
    const docId = monthDocId(y, m - 1);

    if (!isConfigured) {
      let newCount;
      setAssignments(prev => {
        const current = prev[key] || [];
        if (current.find(mm => mm.name === member.name)) { newCount = current.length; return prev; }
        const updated = [...current, member];
        newCount = updated.length;
        return { ...prev, [key]: updated };
      });
      return newCount;
    }

    const ref = doc(db, "assignments", docId);
    const snap = await getDoc(ref);
    const days = snap.exists() ? snap.data().days || {} : {};
    const current = days[key] || [];
    if (current.find(mm => mm.name === member.name)) return current.length;
    const updated = [...current, member];
    days[key] = updated;
    await setDoc(ref, { days });
    return updated.length;
  }, []);

  const removeMember = useCallback(async (key, name) => {
    const [y, m] = key.split("-").map(Number);
    const docId = monthDocId(y, m - 1);

    if (!isConfigured) {
      setAssignments(prev => ({
        ...prev,
        [key]: (prev[key] || []).filter(mm => mm.name !== name),
      }));
      return;
    }

    const ref = doc(db, "assignments", docId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const days = snap.data().days || {};
    const current = days[key] || [];
    days[key] = current.filter(mm => mm.name !== name);
    await setDoc(ref, { days });
  }, []);

  return { assignments, subscribeMonth, addMember, removeMember };
}
