import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Character } from '../app/components/CharacterSheet';

export type { Character };

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  isAdmin: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export const firestoreService = {
  saveUserProfile: async (uid: string, email: string, displayName: string = '', isAdmin: boolean = false) => {
    try {
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, {
        uid,
        email,
        displayName,
        isAdmin,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      }, { merge: true });
    } catch (error: any) {
      console.error('Error saving user profile:', error);
      throw new Error(error.message);
    }
  },

  getUserProfile: async (uid: string): Promise<UserProfile | null> => {
    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return userSnap.data() as UserProfile;
      }
      return null;
    } catch (error: any) {
      console.error('Error getting user profile:', error);
      throw new Error(error.message);
    }
  },

  saveCharacter: async (userId: string, character: Character) => {
    try {
      const charRef = doc(db, 'users', userId, 'characters', character.id);
      await setDoc(charRef, {
        ...character,
        createdAt: character.createdAt || Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    } catch (error: any) {
      console.error('Error saving character:', error);
      throw new Error(error.message);
    }
  },

  getCharacters: async (userId: string): Promise<Character[]> => {
    try {
      const charsCollection = collection(db, 'users', userId, 'characters');
      const snapshot = await getDocs(charsCollection);
      return snapshot.docs.map(doc => ({
        ...doc.data() as Character,
        id: doc.id,
      }));
    } catch (error: any) {
      console.error('Error getting characters:', error);
      throw new Error(error.message);
    }
  },

  getCharacter: async (userId: string, characterId: string): Promise<Character | null> => {
    try {
      const charRef = doc(db, 'users', userId, 'characters', characterId);
      const charSnap = await getDoc(charRef);
      if (charSnap.exists()) {
        return {
          ...charSnap.data() as Character,
          id: charSnap.id,
        };
      }
      return null;
    } catch (error: any) {
      console.error('Error getting character:', error);
      throw new Error(error.message);
    }
  },

  updateCharacter: async (userId: string, characterId: string, updates: Partial<Character>) => {
    try {
      const charRef = doc(db, 'users', userId, 'characters', characterId);
      await updateDoc(charRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    } catch (error: any) {
      console.error('Error updating character:', error);
      throw new Error(error.message);
    }
  },

  deleteCharacter: async (userId: string, characterId: string) => {
    try {
      const charRef = doc(db, 'users', userId, 'characters', characterId);
      await deleteDoc(charRef);
    } catch (error: any) {
      console.error('Error deleting character:', error);
      throw new Error(error.message);
    }
  },

  saveNote: async (userId: string, note: Note) => {
    try {
      const noteRef = doc(db, 'users', userId, 'notes', note.id);
      await setDoc(noteRef, note);
    } catch (error: any) {
      console.error('Error saving note:', error);
      throw new Error(error.message);
    }
  },

  getNotes: async (userId: string): Promise<Note[]> => {
    try {
      const notesCollection = collection(db, 'users', userId, 'notes');
      const snapshot = await getDocs(notesCollection);
      return snapshot.docs.map(doc => ({
        ...doc.data() as Note,
        id: doc.id,
      }));
    } catch (error: any) {
      console.error('Error getting notes:', error);
      throw new Error(error.message);
    }
  },

  updateNote: async (userId: string, noteId: string, updates: Partial<Note>) => {
    try {
      const noteRef = doc(db, 'users', userId, 'notes', noteId);
      await updateDoc(noteRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    } catch (error: any) {
      console.error('Error updating note:', error);
      throw new Error(error.message);
    }
  },

  deleteNote: async (userId: string, noteId: string) => {
    try {
      const noteRef = doc(db, 'users', userId, 'notes', noteId);
      await deleteDoc(noteRef);
    } catch (error: any) {
      console.error('Error deleting note:', error);
      throw new Error(error.message);
    }
  },
};
