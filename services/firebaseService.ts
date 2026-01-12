import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  deleteDoc, 
  doc,
  limit,
  serverTimestamp 
} from "firebase/firestore";
import { HistoryItem } from "../types";

const firebaseConfig = {
  apiKey: "AIzaSyByinSghEyWYeagZCURCFx_sEx_d-ju2t0",
  authDomain: "ai-project-builder-6ec4e.firebaseapp.com",
  projectId: "ai-project-builder-6ec4e",
  storageBucket: "ai-project-builder-6ec4e.firebasestorage.app",
  messagingSenderId: "11147816504",
  appId: "1:11147816504:web:7c290e528cce354560c0cd",
  measurementId: "G-YVM8NWW8K6"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const sanitize = (obj: any) => {
  return JSON.parse(JSON.stringify(obj, (key, value) => 
    value === undefined ? null : value
  ));
};

export const saveHistoryToCloud = async (userId: string, item: Omit<HistoryItem, 'id'>) => {
  try {
    const docRef = await addDoc(collection(db, "history"), sanitize({
      ...item,
      userId,
      timestamp: serverTimestamp() 
    }));
    return docRef.id;
  } catch (e) {
    console.error("Error saving to Firestore:", e);
    throw e;
  }
};

export const fetchHistoryFromCloud = async (userId: string): Promise<HistoryItem[]> => {
  try {
    const q = query(
      collection(db, "history"),
      where("userId", "==", userId),
      orderBy("timestamp", "desc"),
      limit(20)
    );

    const querySnapshot = await getDocs(q);
    const history: HistoryItem[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      history.push({ 
        id: doc.id, 
        ...data,
        timestamp: data.timestamp?.toMillis ? data.timestamp.toMillis() : Date.now() 
      } as HistoryItem);
    });
    return history;
  } catch (e) {
    console.error("Error fetching from Firestore:", e);
    return [];
  }
};

export const deleteHistoryItemFromCloud = async (itemId: string) => {
  try {
    await deleteDoc(doc(db, "history", itemId));
  } catch (e) {
    console.error("Error deleting document:", e);
    throw e;
  }
};

export const clearCloudHistory = async (userId: string) => {
  try {
    const q = query(collection(db, "history"), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    const deletePromises = querySnapshot.docs.map(d => deleteDoc(doc(db, "history", d.id)));
    await Promise.all(deletePromises);
  } catch (e) {
    console.error("Error clearing history:", e);
  }
};