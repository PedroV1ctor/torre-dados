import { useState, useEffect } from 'react';
import { View, ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Firebase imports
import { authService } from '../imports/authService';
import { firestoreService } from '../imports/firestoreService';

import AuthScreen from './components/AuthScreen';
import CharacterList from './components/CharacterList';
import CharacterSheet, { Character } from './components/CharacterSheet';
import MiniCharacterSheet from './components/MiniCharacterSheet';
import NewCharacterModal from './components/NewCharacterModal';
import DiceRoller from './components/DiceRoller';
import NotesApp from './components/NotesApp';

const Tab = createBottomTabNavigator();
type TabType = 'characters' | 'dice' | 'notes';

export default function App() {
  const [user, setUser] = useState<{ uid: string; email: string } | null>(null);
  const [currentTab, setCurrentTab] = useState<TabType>('characters');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [showNewCharModal, setShowNewCharModal] = useState(false);
  const [showMiniSheet, setShowMiniSheet] = useState(false);
  const [loading, setLoading] = useState(true);

  // Listen to Firebase authentication state
  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged(async (authUser) => {
      if (authUser) {
        setUser({ uid: authUser.uid, email: authUser.email || '' });
        
        // 1. Carregar do AsyncStorage primeiro (carregamento offline/fallback rápido)
        try {
          const localSaved = await AsyncStorage.getItem(`torre-dados-characters-${authUser.uid}`);
          if (localSaved) {
            setCharacters(JSON.parse(localSaved));
          }
        } catch (error) {
          console.error('Erro ao carregar personagens do AsyncStorage:', error);
        }

        // 2. Carregar do Firestore (sincronização na nuvem)
        try {
          const chars = await firestoreService.getCharacters(authUser.uid);
          if (chars && chars.length > 0) {
            setCharacters(chars);
          }
        } catch (error) {
          console.error('Error loading characters from Firestore:', error);
        }
      } else {
        setUser(null);
        setCharacters([]);
        setSelectedCharacter(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Save characters to Firestore when they change

  useEffect(() => {
    const saveCharacters = async () => {
      if (user && characters.length > 0) {
        try {
          for (const character of characters) {
            await firestoreService.saveCharacter(user.uid, character);
          }
        } catch (error) {
          console.error('Error saving characters to Firestore:', error);
        }
      }
    };
    saveCharacters();
  }, [characters, user]);

  // Salvar personagens no AsyncStorage local sempre que houver mudanças
  useEffect(() => {
    const saveLocalCharacters = async () => {
      if (user) {
        try {
          await AsyncStorage.setItem(
            `torre-dados-characters-${user.uid}`,
            JSON.stringify(characters)
          );
        } catch (error) {
          console.error('Erro ao salvar personagens no AsyncStorage:', error);
        }
      }
    };
    saveLocalCharacters();
  }, [characters, user]);

  const handleLogin = async (uid: string, email: string) => {
    setUser({ uid, email });
    try {
      // Characters will be loaded automatically by the auth state listener
    } catch (error) {
      console.error('Error in handleLogin:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await authService.signOut();
      setUser(null);
      setCharacters([]);
      setSelectedCharacter(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleCreateCharacter = (newChar: Character) => {
    setCharacters([newChar, ...characters]);
    setShowNewCharModal(false);
  };

  const handleSelectCharacter = (char: Character) => {
    setSelectedCharacter(char);
    setShowMiniSheet(true);
  };

  const handleSaveCharacter = (updated: Character) => {
    setCharacters(characters.map(c => (c.id === updated.id ? updated : c)));
    setSelectedCharacter(updated);
  };

  const handleDeleteCharacter = (id: string) => {
    setCharacters(characters.filter(c => c.id !== id));
    if (selectedCharacter?.id === id) {
      setSelectedCharacter(null);
    }
    // Delete from Firestore
    if (user) {
      firestoreService.deleteCharacter(user.uid, id).catch(error => {
        console.error('Error deleting character from Firestore:', error);
      });
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  if (showMiniSheet && selectedCharacter) {
    return (
      <View style={styles.container}>
        <MiniCharacterSheet
          character={selectedCharacter}
          onClose={() => {
            setShowMiniSheet(false);
            setSelectedCharacter(null);
          }}
          onOpenFull={() => setShowMiniSheet(false)}
          onSave={handleSaveCharacter}
        />
      </View>
    );
  }

  if (selectedCharacter) {
    return (
      <View style={styles.container}>
        <CharacterSheet
          character={selectedCharacter}
          onSave={handleSaveCharacter}
          onDelete={handleDeleteCharacter}
          onClose={() => setSelectedCharacter(null)}
        />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ color, size }) => {
            let iconName = 'file';
            if (route.name === 'Characters') iconName = 'file-document';
            if (route.name === 'Dice') iconName = 'dice-d20';
            if (route.name === 'Notes') iconName = 'note-text';
            return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#ea580c',
          tabBarInactiveTintColor: '#888',
          tabBarStyle: styles.tabBar,
        })}
      >
        <Tab.Screen
          name="Characters"
          options={{ title: 'Fichas' }}
        >
          {() => (
            <CharacterList
              characters={characters}
              onSelectCharacter={handleSelectCharacter}
              onNewCharacter={() => setShowNewCharModal(true)}
              onLogout={handleLogout}
            />
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Dice"
          options={{ title: 'Dados' }}
        >
          {() => <DiceRoller />}
        </Tab.Screen>
        <Tab.Screen
          name="Notes"
          options={{ title: 'Notas' }}
        >
          {() => <NotesApp user={user} />}
        </Tab.Screen>
      </Tab.Navigator>

      {showNewCharModal && (
        <NewCharacterModal
          onCreate={handleCreateCharacter}
          onClose={() => setShowNewCharModal(false)}
        />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
  },
  tabBar: {
    backgroundColor: '#1e293b',
    borderTopColor: '#334155',
    borderTopWidth: 1,
  },
});

