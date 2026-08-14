/**
 * Firebase yapılandırması.
 *
 * Firebase Console (https://console.firebase.google.com) üzerinden projenizi oluşturun:
 * 1. Proje oluştur -> Firebase'e ekle -> uygulama ekle (Android için: com.numeramatch.app)
 * 2. Proje Ayarları -> Uygulamalarınız -> firebaseConfig bilgilerini aşağıya yapıştırın.
 *
 * Boş bırakılırsa uygulama MOCK modda çalışır (veritabanı olmadan, örnek profillerle).
 */
export const FIREBASE_CONFIG = {
  apiKey: process.env.FIREBASE_API_KEY || "",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.FIREBASE_APP_ID || "",
};

export const IS_FIREBASE_CONFIGURED = Boolean(
  FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId
);

/** Expo EAS build için gereken Expo proje ID (npx eas init ile oluşturulur) */
export const EXPO_PROJECT_ID = process.env.EXPO_PROJECT_ID || "";