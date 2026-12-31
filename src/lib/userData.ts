import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  type Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export interface Transcription {
  id: string;
  text: string;
  createdAt: Date;
}

export interface UserProfile {
  saveCount: number;
  isPaid: boolean;
}

export function watchProfile(
  userId: string,
  onData: (profile: UserProfile) => void,
  onError: () => void
) {
  return onSnapshot(
    doc(db, "users", userId),
    (snap) => onData({ saveCount: snap.get("saveCount") ?? 0, isPaid: snap.get("isPaid") === true }),
    onError
  );
}

export function watchTranscriptions(
  userId: string,
  onData: (items: Transcription[]) => void,
  onError: () => void
) {
  return onSnapshot(
    query(collection(db, "users", userId, "transcriptions"), orderBy("createdAt", "desc")),
    (snap) =>
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          text: d.get("text") as string,
          createdAt: (d.get("createdAt") as Timestamp | null)?.toDate() ?? new Date(),
        }))
      ),
    onError
  );
}

export const deleteTranscription = (userId: string, id: string) =>
  deleteDoc(doc(db, "users", userId, "transcriptions", id));
