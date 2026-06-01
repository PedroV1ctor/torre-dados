import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Character } from './CharacterSheet';

interface NewCharacterModalProps {
  onClose: () => void;
  onCreate: (character: Character) => void;
}

export default function NewCharacterModal({ onClose, onCreate }: NewCharacterModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    level: 1,
    class: '',
    race: '',
  });

  const handleCreate = () => {
    if (!formData.name.trim()) {
      Alert.alert('Erro', 'Por favor, insira um nome para o personagem');
      return;
    }

    const newCharacter: Character = {
      id: Date.now().toString(),
      name: formData.name,
      level: formData.level,
      class: formData.class,
      race: formData.race,
      attributes: {
        strength: 10,
        dexterity: 10,
        constitution: 10,
        intelligence: 10,
        wisdom: 10,
        charisma: 10,
      },
      skills: {},
      powers: [],
      spells: [],
      attacks: [],
      equipment: [],
      hp: { current: 10, max: 10 },
      mana: { current: 0, max: 0 },
      defense: 10,
      initiative: 0,
      movement: 9,
      money: {
        tc: 0,
        tp: 0,
        to: 0,
        tl: 0,
      },
      resistances: {
        fortitude: 0,
        reflex: 0,
        will: 0,
      },
      xp: {
        current: 0,
      },
      campaign: {
        name: '',
        master: '',
        otherPlayers: '',
      },
      background: '',
      notes: '',
    };
    onCreate(newCharacter);
  };

  return (
    <Modal
      visible={true}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Nova Ficha - Tormenta RPG</Text>
              <Text style={styles.subtitle}>Crie seu personagem</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Nome do Personagem</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(value) => setFormData({ ...formData, name: value })}
                placeholder="Ex: Talude"
                placeholderTextColor="rgba(255, 255, 255, 0.4)"
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Classe</Text>
                <TextInput
                  style={styles.input}
                  value={formData.class}
                  onChangeText={(value) => setFormData({ ...formData, class: value })}
                  placeholder="Ex: Guerreiro"
                  placeholderTextColor="rgba(255, 255, 255, 0.4)"
                />
              </View>

              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.label}>Raça</Text>
                <TextInput
                  style={styles.input}
                  value={formData.race}
                  onChangeText={(value) => setFormData({ ...formData, race: value })}
                  placeholder="Ex: Humano"
                  placeholderTextColor="rgba(255, 255, 255, 0.4)"
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Nível</Text>
              <View style={styles.levelContainer}>
                <TouchableOpacity
                  style={styles.levelButton}
                  onPress={() =>
                    setFormData({
                      ...formData,
                      level: Math.max(1, formData.level - 1),
                    })
                  }
                >
                  <MaterialCommunityIcons name="minus" size={20} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.levelValue}>{formData.level}</Text>
                <TouchableOpacity
                  style={styles.levelButton}
                  onPress={() =>
                    setFormData({
                      ...formData,
                      level: Math.min(20, formData.level + 1),
                    })
                  }
                >
                  <MaterialCommunityIcons name="plus" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.infoBox}>
              <MaterialCommunityIcons name="lightbulb" size={20} color="#fed7aa" />
              <Text style={styles.infoText}>
                Após criar a ficha, você poderá editar todos os detalhes: atributos, perícias,
                magias, equipamentos e muito mais!
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={styles.buttonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.createButton]}
              onPress={handleCreate}
            >
              <MaterialCommunityIcons name="plus" size={20} color="#fff" />
              <Text style={styles.buttonText}>Criar Ficha</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#1e293b',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: 'rgba(234, 88, 12, 0.3)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#7c2d12',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#fed7aa',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    maxHeight: '60%',
  },
  formGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  label: {
    color: '#fed7aa',
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '600',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#fff',
    fontSize: 14,
  },
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  levelButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ea580c',
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    minWidth: 50,
    textAlign: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(234, 88, 12, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(234, 88, 12, 0.3)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  infoText: {
    flex: 1,
    color: '#fed7aa',
    fontSize: 12,
    lineHeight: 16,
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cancelButton: {
    backgroundColor: '#64748b',
  },
  createButton: {
    backgroundColor: '#ea580c',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
