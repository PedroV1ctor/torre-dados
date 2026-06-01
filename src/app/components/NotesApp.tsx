import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { firestoreService } from '../../imports/firestoreService';

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

interface NotesAppProps {
  user: { uid: string; email: string } | null;
}

export default function NotesApp({ user }: NotesAppProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [editedContent, setEditedContent] = useState('');
  const [editedTitle, setEditedTitle] = useState('');
  const [showList, setShowList] = useState(true);

  // Carregar notas locais e sincronizar com Firestore
  useEffect(() => {
    const loadNotes = async () => {
      if (!user) return;

      try {
        const saved = await AsyncStorage.getItem(`torre-dados-notes-${user.uid}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          setNotes(
            parsed.map((n: any) => ({
              ...n,
              createdAt: new Date(n.createdAt),
              updatedAt: new Date(n.updatedAt),
            }))
          );
        } else {
          setNotes([]);
        }
      } catch (error) {
        console.error('Erro ao carregar notas do AsyncStorage:', error);
      }

      try {
        const dbNotes = await firestoreService.getNotes(user.uid);
        if (dbNotes && dbNotes.length > 0) {
          setNotes(dbNotes.map((n: any) => ({
            ...n,
            createdAt: new Date(n.createdAt),
            updatedAt: new Date(n.updatedAt),
          })));
        }
      } catch (error) {
        console.error('Erro ao carregar notas do Firestore:', error);
      }
    };
    loadNotes();
  }, [user]);

  // Salvar notas no AsyncStorage local sempre que houver mudanças
  useEffect(() => {
    const saveLocalNotes = async () => {
      if (user) {
        try {
          await AsyncStorage.setItem(`torre-dados-notes-${user.uid}`, JSON.stringify(notes));
        } catch (error) {
          console.error('Erro ao salvar notas no AsyncStorage:', error);
        }
      }
    };
    saveLocalNotes();
  }, [notes, user]);

  // Sincronizar notas com Firestore sempre que houver mudanças
  useEffect(() => {
    const syncNotesToCloud = async () => {
      if (user && notes.length > 0) {
        try {
          for (const note of notes) {
            await firestoreService.saveNote(user.uid, note);
          }
        } catch (error) {
          console.error('Erro ao sincronizar notas no Firestore:', error);
        }
      }
    };
    syncNotesToCloud();
  }, [notes, user]);

  const createNewNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'Nova Anotação',
      content: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setNotes([newNote, ...notes]);
    setSelectedNote(newNote);
    setEditedTitle(newNote.title);
    setEditedContent(newNote.content);
    setShowList(false);
  };

  const updateNote = () => {
    if (!selectedNote) return;

    const updated: Note = {
      ...selectedNote,
      title: editedTitle,
      content: editedContent,
      updatedAt: new Date(),
    };

    setNotes(notes.map((n) => (n.id === updated.id ? updated : n)));
    setSelectedNote(updated);
  };

  const deleteNote = async () => {
    if (!selectedNote) return;

    const performDelete = async () => {
      const idToDelete = selectedNote.id;
      
      // Update state
      setNotes(notes.filter((n) => n.id !== idToDelete));
      setSelectedNote(null);
      setShowList(true);

      // Delete from Firestore
      if (user) {
        try {
          await firestoreService.deleteNote(user.uid, idToDelete);
        } catch (error) {
          console.error('Erro ao deletar nota no Firestore:', error);
        }
      }
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Tem certeza que deseja deletar esta nota?');
      if (confirmed) {
        await performDelete();
      }
    } else {
      Alert.alert('Confirmar', 'Tem certeza que deseja deletar esta nota?', [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Deletar',
          style: 'destructive',
          onPress: performDelete,
        },
      ]);
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('pt-BR');
  };

  if (!showList && selectedNote) {
    return (
      <View style={styles.container}>
        <View style={styles.editor}>
          <View style={styles.editorHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                updateNote();
                setShowList(true);
              }}
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={updateNote} style={styles.headerButton}>
                <MaterialCommunityIcons name="content-save" size={22} color="#10b981" />
              </TouchableOpacity>
              <TouchableOpacity onPress={deleteNote} style={styles.headerButton}>
                <MaterialCommunityIcons name="delete" size={22} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>

          <TextInput
            style={styles.titleInput}
            value={editedTitle}
            onChangeText={setEditedTitle}
            placeholder="Título"
            placeholderTextColor="rgba(255, 255, 255, 0.4)"
          />

          <View style={styles.dateContainer}>
            <View style={styles.dateItem}>
              <MaterialCommunityIcons name="calendar-plus" size={13} color="#94a3b8" />
              <Text style={styles.dateText}>
                Criado: {formatDate(selectedNote.createdAt)}
              </Text>
            </View>
            <View style={styles.dateItem}>
              <MaterialCommunityIcons name="calendar-edit" size={13} color="#fb923c" />
              <Text style={styles.dateText}>
                Modificado: {formatDate(selectedNote.updatedAt)}
              </Text>
            </View>
          </View>

          <TextInput
            style={styles.contentInput}
            value={editedContent}
            onChangeText={setEditedContent}
            placeholder="Escreva sua anotação..."
            placeholderTextColor="rgba(255, 255, 255, 0.4)"
            multiline
            textAlignVertical="top"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📝 Anotações</Text>
        <TouchableOpacity
          style={styles.newButton}
          onPress={createNewNote}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="plus" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {notes.length === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyContainer} showsVerticalScrollIndicator={false}>
          <MaterialCommunityIcons
            name="note-text"
            size={64}
            color="rgba(255, 255, 255, 0.2)"
          />
          <Text style={styles.emptyTitle}>Nenhuma anotação</Text>
          <Text style={styles.emptySubtitle}>Crie sua primeira anotação</Text>
          <TouchableOpacity style={styles.createButton} onPress={createNewNote} activeOpacity={0.8}>
            <MaterialCommunityIcons name="plus" size={20} color="#fff" />
            <Text style={styles.createButtonText}>Criar Anotação</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.notesList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.noteCard}
              onPress={() => {
                setSelectedNote(item);
                setEditedTitle(item.title);
                setEditedContent(item.content);
                setShowList(false);
              }}
              activeOpacity={0.7}
            >
              <View style={styles.noteCardContent}>
                <Text style={styles.noteTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.notePreview} numberOfLines={2}>
                  {item.content || 'Sem conteúdo'}
                </Text>
                <Text style={styles.noteDate}>{formatDate(item.updatedAt)}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#fb923c" />
            </TouchableOpacity>
          )}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  newButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#ea580c',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  notesList: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  noteCardContent: {
    flex: 1,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 6,
  },
  notePreview: {
    fontSize: 13,
    color: '#cbd5e1',
    lineHeight: 18,
    marginBottom: 8,
  },
  noteDate: {
    fontSize: 11,
    color: '#94a3b8',
  },
  editor: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  backButton: {
    padding: 8,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 16,
  },
  headerButton: {
    padding: 8,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
    backgroundColor: '#0f172a',
  },
  dateContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 11,
    color: '#94a3b8',
  },
  contentInput: {
    flex: 1,
    color: '#e2e8f0',
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 16,
    lineHeight: 24,
    backgroundColor: '#0f172a',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.4)',
    marginTop: 12,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: 'rgba(251, 146, 60, 0.6)',
    marginBottom: 24,
  },
  createButton: {
    flexDirection: 'row',
    backgroundColor: '#ea580c',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#ea580c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});
