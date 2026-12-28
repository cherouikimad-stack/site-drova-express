import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SHEETS_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
] as const;

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Minimal provider for admin login (no Drive/Sheets permissions requested up front)
export const basicGoogleAuthProvider = new GoogleAuthProvider();
basicGoogleAuthProvider.setCustomParameters({ prompt: 'select_account' });

// Extended provider used ONLY when admin explicitly connects Google Sheets
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });
for (const scope of SHEETS_SCOPES) {
  googleAuthProvider.addScope(scope);
}

// Keep the Google Workspace OAuth access token strictly in memory (never localStorage/sessionStorage).
let cachedSheetsAccessToken: string | null = null;
let isSigningIn = false;

onAuthStateChanged(auth, (user) => {
  if (!user && !isSigningIn) {
    cachedSheetsAccessToken = null;
  }
});

export function getSheetsAccessToken(): string | null {
  return cachedSheetsAccessToken;
}

export function clearSheetsAccessToken(): void {
  cachedSheetsAccessToken = null;
}

export async function googleSignInBasic(): Promise<User> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, basicGoogleAuthProvider);
    return result.user;
  } finally {
    isSigningIn = false;
  }
}

export async function googleSignInWithSheets(): Promise<{ user: User; accessToken: string | null }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleAuthProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken ?? null;
    cachedSheetsAccessToken = accessToken;
    return { user: result.user, accessToken };
  } finally {
    isSigningIn = false;
  }
}

export async function emailPasswordSignIn(email: string, password: string): Promise<User> {
  try {
    isSigningIn = true;
    const result = await signInWithEmailAndPassword(auth, email.trim(), password);
    return result.user;
  } finally {
    isSigningIn = false;
  }
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function sendAdminVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

