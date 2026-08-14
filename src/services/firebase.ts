import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
// @ts-ignore - getReactNativePersistence yalnızca Metro'nun react-native koşuluyla çözülür
import { getReactNativePersistence } from "@firebase/auth";
import {
  initializeAuth,
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  arrayUnion,
  serverTimestamp,
  addDoc,
  deleteDoc,
  Firestore,
} from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FIREBASE_CONFIG, IS_FIREBASE_CONFIGURED } from "../config/firebase";

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

export function initFirebase(): boolean {
  if (!IS_FIREBASE_CONFIGURED) return false;
  if (getApps().length === 0) {
    app = initializeApp(FIREBASE_CONFIG);
    try {
      initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
    } catch {
      // zaten başlatılmış olabilir
    }
  } else {
    app = getApp();
  }
  db = getFirestore(app);
  return true;
}

export function isFirebaseReady(): boolean {
  return Boolean(app && db);
}

// ---- Auth ----

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  if (!app || !IS_FIREBASE_CONFIGURED) throw new Error("Firebase yapılandırılmadı");
  const auth = getAuth(app);
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  if (!app || !IS_FIREBASE_CONFIGURED) throw new Error("Firebase yapılandırılmadı");
  const auth = getAuth(app);
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function logoutUser(): Promise<void> {
  if (!app || !IS_FIREBASE_CONFIGURED) return;
  await signOut(getAuth(app));
}

export function onAuthChange(cb: (user: User | null) => void): () => void {
  if (!app || !IS_FIREBASE_CONFIGURED) return () => {};
  const auth = getAuth(app);
  return auth.onAuthStateChanged(cb);
}

// ---- Firestore ----

export interface FirestoreUser {
  uid: string;
  name: string;
  surname: string;
  email: string;
  birth: { day: number; month: number; year: number };
  numerology: {
    pisagor: number;
    keldani: number;
    yasamYolu: number;
    kader: number;
    ruhDurtusu: number;
    kisilik: number;
  };
  zodiac: string;
  bio: string;
  photos: string[];
  premium: boolean;
  createdAt: unknown;
}

export async function saveUserProfile(uid: string, profile: Omit<FirestoreUser, "uid" | "createdAt">) {
  if (!db) throw new Error("Firestore hazır değil");
  await setDoc(doc(db, "users", uid), {
    ...profile,
    createdAt: serverTimestamp(),
  });
}

export async function getUserProfile(uid: string): Promise<FirestoreUser | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as FirestoreUser;
}

export async function getCandidates(currentUid: string, seenUids: string[]): Promise<FirestoreUser[]> {
  if (!db) return [];
  const q = query(collection(db, "users"), where("uid", "!=", currentUid), limit(20));
  const snaps = await getDocs(q);
  return snaps.docs
    .map((d) => d.data() as FirestoreUser)
    .filter((u) => !seenUids.includes(u.uid));
}

export interface LikeRecord {
  from: string;
  to: string;
  createdAt: unknown;
}

export async function sendLike(fromUid: string, toUid: string): Promise<boolean> {
  if (!db) return false;
  const likeRef = doc(db, "likes", `${fromUid}_${toUid}`);
  const existing = await getDoc(likeRef);
  if (existing.exists()) return false;

  await setDoc(likeRef, { from: fromUid, to: toUid, createdAt: serverTimestamp() });

  const reverse = await getDoc(doc(db, "likes", `${toUid}_${fromUid}`));
  const isMatch = reverse.exists();

  if (isMatch) {
    const matchRef = doc(db, "matches", `${fromUid}_${toUid}`);
    await setDoc(matchRef, {
      users: [fromUid, toUid],
      createdAt: serverTimestamp(),
      lastMessage: "",
      lastMessageAt: null,
    });
    await updateDoc(doc(db, "users", fromUid), { matchedWith: arrayUnion(toUid) });
    await updateDoc(doc(db, "users", toUid), { matchedWith: arrayUnion(fromUid) });
  }
  return isMatch;
}

export async function getMyMatches(uid: string) {
  if (!db) return [];
  const q = query(
    collection(db, "matches"),
    where("users", "array-contains", uid),
    orderBy("createdAt", "desc")
  );
  const snaps = await getDocs(q);
  return snaps.docs.map((d) => d.data());
}

export async function sendMessage(chatId: string, fromUid: string, text: string) {
  if (!db) throw new Error("Firestore hazır değil");
  await addDoc(collection(db, "chats", chatId, "messages"), {
    from: fromUid,
    text,
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, "matches", chatId), {
    lastMessage: text,
    lastMessageAt: serverTimestamp(),
  });
}

export async function listenToMessages(
  chatId: string,
  cb: (msgs: { from: string; text: string }[]) => void
): Promise<() => void> {
  if (!db) return () => {};
  const q = query(collection(db, "chats", chatId, "messages"), orderBy("createdAt", "asc"));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => d.data() as { from: string; text: string }));
  });
}

export { doc, getDoc, updateDoc, collection, query, where, arrayUnion };

export default {
  initFirebase,
  isFirebaseReady,
  registerWithEmail,
  loginWithEmail,
  logoutUser,
  onAuthChange,
  saveUserProfile,
  getUserProfile,
  getCandidates,
  sendLike,
  getMyMatches,
  sendMessage,
  listenToMessages,
  deleteDoc,
};