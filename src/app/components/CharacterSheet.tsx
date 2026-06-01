import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export interface Character {
  id: string;
  name: string;
  level: number;
  class: string;
  race: string;
  image?: string;
  attributes: {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
  };
  skills: { [key: string]: { trained: boolean; bonus: number; specialization?: string } };
  powers: Array<{ name: string; description: string; cost: string; type: 'passive' | 'active' | 'special' }>;
  spells: Array<{ name: string; description: string; manaCost: number; circle: number }>;
  attacks: Array<{ name: string; bonus: number; damage: string }>;
  equipment: Array<{ name: string; weight: number; effects: string }>;
  hp: { current: number; max: number };
  mana: { current: number; max: number };
  defense: number;
  initiative: number;
  movement: number;
  money: { tc: number; tp: number; to: number; tl: number };
  resistances: { fortitude: number; reflex: number; will: number };
  xp: { current: number };
  campaign: { name: string; master: string; otherPlayers: string };
  background: string;
  notes: string;
}

interface CharacterSheetProps {
  character: Character;
  onSave: (character: Character) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const tormentaSkills = [
  { name: 'Adestrar Animais', attribute: 'charisma' },
  { name: 'Atletismo', attribute: 'strength' },
  { name: 'Atuação 1', attribute: 'charisma' },
  { name: 'Atuação 2', attribute: 'charisma' },
  { name: 'Cavalgar', attribute: 'dexterity' },
  { name: 'Conhecimento 1', attribute: 'intelligence' },
  { name: 'Conhecimento 2', attribute: 'intelligence' },
  { name: 'Cura', attribute: 'wisdom' },
  { name: 'Diplomacia', attribute: 'charisma' },
  { name: 'Enganação', attribute: 'charisma' },
  { name: 'Furtividade', attribute: 'dexterity' },
  { name: 'Identificar Magia', attribute: 'intelligence' },
  { name: 'Iniciativa', attribute: 'dexterity' },
  { name: 'Intimidação', attribute: 'charisma' },
  { name: 'Intuição', attribute: 'wisdom' },
  { name: 'Ladinagem', attribute: 'dexterity' },
  { name: 'Obter Informação', attribute: 'charisma' },
  { name: 'Ofício 1', attribute: 'intelligence' },
  { name: 'Ofício 2', attribute: 'intelligence' },
  { name: 'Percepção', attribute: 'wisdom' },
  { name: 'Sobrevivência', attribute: 'wisdom' },
];

export const attributeNames: { [key: string]: string } = {
  strength: 'Força',
  dexterity: 'Destreza',
  constitution: 'Constituição',
  intelligence: 'Inteligência',
  wisdom: 'Sabedoria',
  charisma: 'Carisma',
};

export default function CharacterSheet({ character, onSave, onDelete, onClose }: CharacterSheetProps) {
  const [editedChar, setEditedChar] = useState<Character>({
    ...character,
    money: character.money || { tc: 0, tp: 0, to: 0, tl: 0 },
    resistances: character.resistances || { fortitude: 0, reflex: 0, will: 0 },
    xp: character.xp || { current: 0 },
    campaign: character.campaign || { name: '', master: '', otherPlayers: '' },
    skills: character.skills || {},
    powers: character.powers || [],
    spells: character.spells || [],
    attacks: character.attacks || [],
    equipment: character.equipment || [],
  });

  const [currentTab, setCurrentTab] = useState<'basics' | 'attributes' | 'combat' | 'inventory' | 'details'>('basics');

  const handleSave = async () => {
    onSave(editedChar);
    try {
      await AsyncStorage.setItem(`character-${editedChar.id}`, JSON.stringify(editedChar));
      Alert.alert('Sucesso', 'Ficha salva com sucesso!');
    } catch (error) {
      console.error('Error saving character:', error);
      Alert.alert('Erro', 'Não foi possível salvar a ficha.');
    }
  };

  const handleDelete = () => {
    const performDelete = () => {
      onDelete(editedChar.id);
      onClose();
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Tem certeza que deseja excluir ${editedChar.name}? Esta ação não pode ser desfeita.`);
      if (confirmed) {
        performDelete();
      }
    } else {
      Alert.alert(
        'Confirmar Exclusão',
        `Tem certeza que deseja excluir ${editedChar.name}? Esta ação não pode ser desfeita.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Excluir',
            style: 'destructive',
            onPress: performDelete,
          },
        ]
      );
    }
  };

  const calculateModifier = (value: number) => {
    const mod = Math.floor((value - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  };

  const getAttributeModifier = (attrKey: string): number => {
    const value = editedChar.attributes[attrKey as keyof typeof editedChar.attributes] || 10;
    return Math.floor((value - 10) / 2);
  };

  const calculateSkillTotal = (skillName: string, attrKey: string) => {
    const skill = editedChar.skills[skillName] || { trained: false, bonus: 0 };
    const attrMod = getAttributeModifier(attrKey);
    const levelBonus = Math.floor(editedChar.level / 2);
    const trainedBonus = skill.trained ? 3 : 0;
    const total = attrMod + levelBonus + trainedBonus + (skill.bonus || 0);
    return total >= 0 ? `+${total}` : `${total}`;
  };

  const toggleSkillTrained = (skillName: string) => {
    const currentSkill = editedChar.skills[skillName] || { trained: false, bonus: 0 };
    setEditedChar({
      ...editedChar,
      skills: {
        ...editedChar.skills,
        [skillName]: { ...currentSkill, trained: !currentSkill.trained },
      },
    });
  };

  const updateSkillBonus = (skillName: string, bonus: number) => {
    const currentSkill = editedChar.skills[skillName] || { trained: false, bonus: 0 };
    setEditedChar({
      ...editedChar,
      skills: {
        ...editedChar.skills,
        [skillName]: { ...currentSkill, bonus },
      },
    });
  };

  const updateSkillSpecialization = (skillName: string, specialization: string) => {
    const currentSkill = editedChar.skills[skillName] || { trained: false, bonus: 0 };
    setEditedChar({
      ...editedChar,
      skills: {
        ...editedChar.skills,
        [skillName]: { ...currentSkill, specialization },
      },
    });
  };

  const getSkillDisplayName = (skillName: string) => {
    const skill = editedChar.skills[skillName];
    if (skill?.specialization && (skillName.includes('Ofício') || skillName.includes('Conhecimento') || skillName.includes('Atuação'))) {
      return `${skillName} (${skill.specialization})`;
    }
    return skillName;
  };

  const calculateXPForNextLevel = (level: number): number => {
    const xpTable: { [key: number]: number } = {
      1: 0, 2: 1000, 3: 3000, 4: 6000, 5: 10000,
      6: 15000, 7: 21000, 8: 28000, 9: 36000, 10: 45000,
      11: 55000, 12: 66000, 13: 78000, 14: 91000, 15: 105000,
      16: 120000, 17: 136000, 18: 153000, 19: 171000, 20: 190000,
    };
    return xpTable[level + 1] || 0;
  };

  const calculateResistanceTotal = (type: 'fortitude' | 'reflex' | 'will') => {
    const halfLevel = Math.floor(editedChar.level / 2);
    let abilityMod = 0;

    if (type === 'fortitude') {
      abilityMod = getAttributeModifier('constitution');
    } else if (type === 'reflex') {
      abilityMod = getAttributeModifier('dexterity');
    } else if (type === 'will') {
      abilityMod = getAttributeModifier('wisdom');
    }

    const others = editedChar.resistances?.[type] || 0;
    const total = halfLevel + abilityMod + others;
    return total >= 0 ? `+${total}` : `${total}`;
  };

  const updateAttribute = (attr: keyof Character['attributes'], value: number) => {
    setEditedChar({
      ...editedChar,
      attributes: { ...editedChar.attributes, [attr]: value },
    });
  };

  // Attacks helper
  const addAttack = () => {
    setEditedChar({
      ...editedChar,
      attacks: [...editedChar.attacks, { name: 'Novo Ataque', bonus: 0, damage: '1d6' }],
    });
  };

  const updateAttack = (index: number, field: string, value: any) => {
    const updated = [...editedChar.attacks];
    updated[index] = { ...updated[index], [field]: value };
    setEditedChar({ ...editedChar, attacks: updated });
  };

  const removeAttack = (index: number) => {
    setEditedChar({
      ...editedChar,
      attacks: editedChar.attacks.filter((_, i) => i !== index),
    });
  };

  // Spells helper
  const addSpell = () => {
    setEditedChar({
      ...editedChar,
      spells: [...editedChar.spells, { name: 'Nova Magia', description: '', manaCost: 1, circle: 1 }],
    });
  };

  const updateSpell = (index: number, field: string, value: any) => {
    const updated = [...editedChar.spells];
    updated[index] = { ...updated[index], [field]: value };
    setEditedChar({ ...editedChar, spells: updated });
  };

  const removeSpell = (index: number) => {
    setEditedChar({
      ...editedChar,
      spells: editedChar.spells.filter((_, i) => i !== index),
    });
  };

  // Powers helper
  const addPower = () => {
    setEditedChar({
      ...editedChar,
      powers: [...editedChar.powers, { name: 'Nova Habilidade', description: '', cost: '', type: 'active' }],
    });
  };

  const updatePower = (index: number, field: string, value: any) => {
    const updated = [...editedChar.powers];
    updated[index] = { ...updated[index], [field]: value };
    setEditedChar({ ...editedChar, powers: updated });
  };

  const removePower = (index: number) => {
    setEditedChar({
      ...editedChar,
      powers: editedChar.powers.filter((_, i) => i !== index),
    });
  };

  // Equipment helper
  const addEquipment = () => {
    setEditedChar({
      ...editedChar,
      equipment: [...editedChar.equipment, { name: 'Novo Item', weight: 0, effects: '' }],
    });
  };

  const updateEquipment = (index: number, field: string, value: any) => {
    const updated = [...editedChar.equipment];
    updated[index] = { ...updated[index], [field]: value };
    setEditedChar({ ...editedChar, equipment: updated });
  };

  const removeEquipment = (index: number) => {
    setEditedChar({
      ...editedChar,
      equipment: editedChar.equipment.filter((_, i) => i !== index),
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {editedChar.name || 'Nova Ficha'}
        </Text>
        <TouchableOpacity onPress={handleSave} style={styles.headerBtn}>
          <MaterialCommunityIcons name="content-save" size={24} color="#10b981" />
        </TouchableOpacity>
      </View>

      {/* Tabs list (Scrollable on small screens) */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScrollView}>
          {[
            { id: 'basics', label: 'Básico' },
            { id: 'attributes', label: 'Perícias' },
            { id: 'combat', label: 'Combate' },
            { id: 'inventory', label: 'Itens' },
            { id: 'details', label: 'História' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, currentTab === tab.id && styles.tabActive]}
              onPress={() => setCurrentTab(tab.id as any)}
            >
              <Text style={[styles.tabText, currentTab === tab.id && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* BASICS TAB */}
        {currentTab === 'basics' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Informações Gerais</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Nome do Personagem</Text>
              <TextInput
                style={styles.input}
                value={editedChar.name}
                onChangeText={(text) => setEditedChar({ ...editedChar, name: text })}
                placeholder="Nome"
                placeholderTextColor="rgba(255, 255, 255, 0.4)"
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Nível</Text>
                <TextInput
                  style={styles.input}
                  value={editedChar.level.toString()}
                  onChangeText={(val) => setEditedChar({ ...editedChar, level: parseInt(val) || 1 })}
                  keyboardType="number-pad"
                />
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.label}>Defesa</Text>
                <TextInput
                  style={styles.input}
                  value={editedChar.defense.toString()}
                  onChangeText={(val) => setEditedChar({ ...editedChar, defense: parseInt(val) || 10 })}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Classe</Text>
                <TextInput
                  style={styles.input}
                  value={editedChar.class}
                  onChangeText={(val) => setEditedChar({ ...editedChar, class: val })}
                  placeholder="Classe"
                  placeholderTextColor="rgba(255, 255, 255, 0.4)"
                />
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.label}>Raça</Text>
                <TextInput
                  style={styles.input}
                  value={editedChar.race}
                  onChangeText={(val) => setEditedChar({ ...editedChar, race: val })}
                  placeholder="Raça"
                  placeholderTextColor="rgba(255, 255, 255, 0.4)"
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Link da Imagem (URL)</Text>
              <TextInput
                style={styles.input}
                value={editedChar.image}
                onChangeText={(val) => setEditedChar({ ...editedChar, image: val })}
                placeholder="https://exemplo.com/foto.png"
                placeholderTextColor="rgba(255, 255, 255, 0.4)"
              />
            </View>

            <Text style={styles.sectionTitle}>Pontos de Vida & Mana</Text>
            <View style={styles.row}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>HP Atual</Text>
                <TextInput
                  style={styles.input}
                  value={editedChar.hp.current.toString()}
                  onChangeText={(val) => setEditedChar({ ...editedChar, hp: { ...editedChar.hp, current: parseInt(val) || 0 } })}
                  keyboardType="number-pad"
                />
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.label}>HP Máximo</Text>
                <TextInput
                  style={styles.input}
                  value={editedChar.hp.max.toString()}
                  onChangeText={(val) => setEditedChar({ ...editedChar, hp: { ...editedChar.hp, max: parseInt(val) || 0 } })}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Mana Atual</Text>
                <TextInput
                  style={styles.input}
                  value={editedChar.mana.current.toString()}
                  onChangeText={(val) => setEditedChar({ ...editedChar, mana: { ...editedChar.mana, current: parseInt(val) || 0 } })}
                  keyboardType="number-pad"
                />
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.label}>Mana Máxima</Text>
                <TextInput
                  style={styles.input}
                  value={editedChar.mana.max.toString()}
                  onChangeText={(val) => setEditedChar({ ...editedChar, mana: { ...editedChar.mana, max: parseInt(val) || 0 } })}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Iniciativa</Text>
                <TextInput
                  style={styles.input}
                  value={editedChar.initiative.toString()}
                  onChangeText={(val) => setEditedChar({ ...editedChar, initiative: parseInt(val) || 0 })}
                  keyboardType="number-pad"
                />
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.label}>Movimento (m)</Text>
                <TextInput
                  style={styles.input}
                  value={editedChar.movement.toString()}
                  onChangeText={(val) => setEditedChar({ ...editedChar, movement: parseInt(val) || 9 })}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <Text style={styles.sectionTitle}>🛡️ Resistências</Text>
            <View style={styles.resistanceHeader}>
              <Text style={[styles.tableTh, { flex: 2 }]}>Resistência</Text>
              <Text style={[styles.tableTh, { flex: 1, textAlign: 'center' }]}>Total</Text>
              <Text style={[styles.tableTh, { flex: 1, textAlign: 'center' }]}>½ Nível</Text>
              <Text style={[styles.tableTh, { flex: 1, textAlign: 'center' }]}>Mod.</Text>
              <Text style={[styles.tableTh, { flex: 1, textAlign: 'center' }]}>Outros</Text>
            </View>

            {(['fortitude', 'reflex', 'will'] as const).map((type) => {
              const label = type === 'fortitude' ? 'Fortitude (Con)' : type === 'reflex' ? 'Reflexo (Des)' : 'Vontade (Sab)';
              const ability = type === 'fortitude' ? 'constitution' : type === 'reflex' ? 'dexterity' : 'wisdom';
              return (
                <View key={type} style={styles.resistanceRow}>
                  <Text style={[styles.tableTd, { flex: 2, color: '#fff' }]}>{label}</Text>
                  <Text style={[styles.tableTd, { flex: 1, textAlign: 'center', fontWeight: 'bold', color: '#fbbf24' }]}>
                    {calculateResistanceTotal(type)}
                  </Text>
                  <Text style={[styles.tableTd, { flex: 1, textAlign: 'center', color: '#cbd5e1' }]}>
                    {Math.floor(editedChar.level / 2)}
                  </Text>
                  <Text style={[styles.tableTd, { flex: 1, textAlign: 'center', color: '#cbd5e1' }]}>
                    {calculateModifier(editedChar.attributes[ability] || 10)}
                  </Text>
                  <TextInput
                    style={[styles.tableInput, { flex: 1 }]}
                    value={(editedChar.resistances?.[type] || 0).toString()}
                    onChangeText={(val) => {
                      const value = parseInt(val) || 0;
                      setEditedChar({
                        ...editedChar,
                        resistances: { ...editedChar.resistances, [type]: value },
                      });
                    }}
                    keyboardType="number-pad"
                  />
                </View>
              );
            })}

            <Text style={styles.sectionTitle}>⭐ Experiência (XP)</Text>
            <View style={styles.row}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>XP Atual</Text>
                <TextInput
                  style={styles.input}
                  value={(editedChar.xp?.current || 0).toString()}
                  onChangeText={(val) => setEditedChar({ ...editedChar, xp: { current: parseInt(val) || 0 } })}
                  keyboardType="number-pad"
                />
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.label}>XP para Próximo Nível</Text>
                <View style={styles.staticField}>
                  <Text style={styles.staticFieldText}>
                    {calculateXPForNextLevel(editedChar.level).toLocaleString('pt-BR')}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <MaterialCommunityIcons name="delete" size={20} color="#fff" />
              <Text style={styles.deleteButtonText}>Deletar Personagem</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ATTRIBUTES TAB */}
        {currentTab === 'attributes' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Atributos</Text>
            {Object.keys(attributeNames).map((key) => {
              const attrKey = key as keyof Character['attributes'];
              const value = editedChar.attributes[attrKey] || 10;
              return (
                <View key={attrKey} style={styles.attributeRow}>
                  <View style={styles.attributeLabel}>
                    <Text style={styles.attributeName}>{attributeNames[key]}</Text>
                    <Text style={styles.attributeMod}>{calculateModifier(value)}</Text>
                  </View>
                  <View style={styles.attributeControl}>
                    <TouchableOpacity
                      onPress={() => updateAttribute(attrKey, Math.max(1, value - 1))}
                      style={styles.attributeButton}
                    >
                      <MaterialCommunityIcons name="minus" size={16} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.attributeValue}>{value}</Text>
                    <TouchableOpacity
                      onPress={() => updateAttribute(attrKey, Math.min(30, value + 1))}
                      style={styles.attributeButton}
                    >
                      <MaterialCommunityIcons name="plus" size={16} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}

            <Text style={styles.sectionTitle}>Perícias</Text>
            <View style={styles.skillsHeader}>
              <Text style={[styles.tableTh, { flex: 2 }]}>Perícia</Text>
              <Text style={[styles.tableTh, { flex: 0.8, textAlign: 'center' }]}>Treino</Text>
              <Text style={[styles.tableTh, { flex: 1, textAlign: 'center' }]}>Bônus</Text>
              <Text style={[styles.tableTh, { flex: 0.8, textAlign: 'center' }]}>Total</Text>
            </View>

            {tormentaSkills.map((skill) => {
              const currentSkill = editedChar.skills[skill.name] || { trained: false, bonus: 0 };
              const needsSpecialization = skill.name.includes('Ofício') || skill.name.includes('Conhecimento') || skill.name.includes('Atuação');
              return (
                <View key={skill.name} style={styles.skillRow}>
                  <View style={{ flex: 2, paddingRight: 4 }}>
                    <Text style={styles.skillNameText}>
                      {skill.name.split('(')[0].trim().replace(' 2', '')}
                    </Text>
                    {needsSpecialization && (
                      <TextInput
                        style={styles.specializationInput}
                        value={currentSkill.specialization || ''}
                        onChangeText={(text) => updateSkillSpecialization(skill.name, text)}
                        placeholder="Especialização"
                        placeholderTextColor="rgba(255, 255, 255, 0.3)"
                      />
                    )}
                  </View>
                  <View style={{ flex: 0.8, alignItems: 'center' }}>
                    <TouchableOpacity
                      style={[styles.checkbox, currentSkill.trained && styles.checkboxChecked]}
                      onPress={() => toggleSkillTrained(skill.name)}
                    >
                      {currentSkill.trained && <MaterialCommunityIcons name="check" size={14} color="#fff" />}
                    </TouchableOpacity>
                  </View>
                  <TextInput
                    style={[styles.tableInput, { flex: 1 }]}
                    value={(currentSkill.bonus || 0).toString()}
                    onChangeText={(val) => updateSkillBonus(skill.name, parseInt(val) || 0)}
                    keyboardType="number-pad"
                  />
                  <Text style={[styles.tableTd, { flex: 0.8, textAlign: 'center', fontWeight: 'bold', color: '#fbbf24' }]}>
                    {calculateSkillTotal(skill.name, skill.attribute)}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* COMBAT TAB */}
        {currentTab === 'combat' && (
          <View style={styles.tabContent}>
            <View style={styles.rowHeader}>
              <Text style={styles.sectionTitle}>Ataques</Text>
              <TouchableOpacity onPress={addAttack} style={styles.addButton}>
                <MaterialCommunityIcons name="plus" size={16} color="#fff" />
                <Text style={styles.addButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>

            {editedChar.attacks.map((attack, index) => (
              <View key={index} style={styles.cardContainer}>
                <View style={styles.cardHeader}>
                  <TextInput
                    style={[styles.cardTitleInput, { flex: 1 }]}
                    value={attack.name}
                    onChangeText={(val) => updateAttack(index, 'name', val)}
                    placeholder="Nome do Ataque"
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                  />
                  <TouchableOpacity onPress={() => removeAttack(index)} style={styles.removeBtn}>
                    <MaterialCommunityIcons name="close" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>
                <View style={styles.row}>
                  <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                    <Text style={styles.label}>Bônus de Ataque</Text>
                    <TextInput
                      style={styles.input}
                      value={attack.bonus.toString()}
                      onChangeText={(val) => updateAttack(index, 'bonus', parseInt(val) || 0)}
                      keyboardType="number-pad"
                    />
                  </View>
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={styles.label}>Dano</Text>
                    <TextInput
                      style={styles.input}
                      value={attack.damage}
                      onChangeText={(val) => updateAttack(index, 'damage', val)}
                      placeholder="Ex: 1d8+2"
                      placeholderTextColor="rgba(255, 255, 255, 0.4)"
                    />
                  </View>
                </View>
              </View>
            ))}

            <View style={styles.rowHeader}>
              <Text style={styles.sectionTitle}>Magias</Text>
              <TouchableOpacity onPress={addSpell} style={styles.addButton}>
                <MaterialCommunityIcons name="plus" size={16} color="#fff" />
                <Text style={styles.addButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>

            {editedChar.spells.map((spell, index) => (
              <View key={index} style={styles.cardContainer}>
                <View style={styles.cardHeader}>
                  <TextInput
                    style={[styles.cardTitleInput, { flex: 1 }]}
                    value={spell.name}
                    onChangeText={(val) => updateSpell(index, 'name', val)}
                    placeholder="Nome da Magia"
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                  />
                  <TouchableOpacity onPress={() => removeSpell(index)} style={styles.removeBtn}>
                    <MaterialCommunityIcons name="close" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>
                <View style={styles.row}>
                  <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                    <Text style={styles.label}>Círculo</Text>
                    <TextInput
                      style={styles.input}
                      value={spell.circle.toString()}
                      onChangeText={(val) => updateSpell(index, 'circle', parseInt(val) || 1)}
                      keyboardType="number-pad"
                    />
                  </View>
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={styles.label}>Custo PM</Text>
                    <TextInput
                      style={styles.input}
                      value={spell.manaCost.toString()}
                      onChangeText={(val) => updateSpell(index, 'manaCost', parseInt(val) || 0)}
                      keyboardType="number-pad"
                    />
                  </View>
                </View>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Descrição</Text>
                  <TextInput
                    style={[styles.input, styles.multilineInput]}
                    value={spell.description}
                    onChangeText={(val) => updateSpell(index, 'description', val)}
                    placeholder="Efeitos da magia..."
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                    multiline
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        {/* INVENTORY TAB */}
        {currentTab === 'inventory' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Tesouro (Dinheiro)</Text>
            <View style={styles.row}>
              {[
                { label: 'TC (Cobre)', key: 'tc' },
                { label: 'TP (Prata)', key: 'tp' },
                { label: 'TO (Ouro)', key: 'to' },
                { label: 'TL (Platina)', key: 'tl' },
              ].map(({ label, key }) => (
                <View key={key} style={[styles.formGroup, { flex: 1, marginRight: key === 'tl' ? 0 : 6 }]}>
                  <Text style={styles.label}>{label}</Text>
                  <TextInput
                    style={styles.input}
                    value={(editedChar.money[key as keyof typeof editedChar.money] || 0).toString()}
                    onChangeText={(val) =>
                      setEditedChar({
                        ...editedChar,
                        money: { ...editedChar.money, [key]: parseInt(val) || 0 },
                      })
                    }
                    keyboardType="number-pad"
                  />
                </View>
              ))}
            </View>

            <View style={styles.rowHeader}>
              <Text style={styles.sectionTitle}>Equipamentos</Text>
              <TouchableOpacity onPress={addEquipment} style={styles.addButton}>
                <MaterialCommunityIcons name="plus" size={16} color="#fff" />
                <Text style={styles.addButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>

            {editedChar.equipment.map((item, index) => (
              <View key={index} style={styles.cardContainer}>
                <View style={styles.cardHeader}>
                  <TextInput
                    style={[styles.cardTitleInput, { flex: 1 }]}
                    value={item.name}
                    onChangeText={(val) => updateEquipment(index, 'name', val)}
                    placeholder="Nome do Item"
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                  />
                  <TouchableOpacity onPress={() => removeEquipment(index)} style={styles.removeBtn}>
                    <MaterialCommunityIcons name="close" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Peso (Kg)</Text>
                  <TextInput
                    style={styles.input}
                    value={(item.weight || 0).toString()}
                    onChangeText={(val) => updateEquipment(index, 'weight', parseFloat(val) || 0)}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Efeitos/Propriedades</Text>
                  <TextInput
                    style={[styles.input, styles.multilineInput]}
                    value={item.effects}
                    onChangeText={(val) => updateEquipment(index, 'effects', val)}
                    placeholder="Efeitos adicionais do item..."
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                    multiline
                  />
                </View>
              </View>
            ))}

            <View style={styles.rowHeader}>
              <Text style={styles.sectionTitle}>Habilidades & Poderes</Text>
              <TouchableOpacity onPress={addPower} style={styles.addButton}>
                <MaterialCommunityIcons name="plus" size={16} color="#fff" />
                <Text style={styles.addButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>

            {editedChar.powers.map((power, index) => (
              <View key={index} style={styles.cardContainer}>
                <View style={styles.cardHeader}>
                  <TextInput
                    style={[styles.cardTitleInput, { flex: 1 }]}
                    value={power.name}
                    onChangeText={(val) => updatePower(index, 'name', val)}
                    placeholder="Nome da Habilidade"
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                  />
                  <TouchableOpacity onPress={() => removePower(index)} style={styles.removeBtn}>
                    <MaterialCommunityIcons name="close" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>
                <View style={styles.row}>
                  <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                    <Text style={styles.label}>Custo (PM / Ativo)</Text>
                    <TextInput
                      style={styles.input}
                      value={power.cost}
                      onChangeText={(val) => updatePower(index, 'cost', val)}
                      placeholder="Ex: 2 PM ou Passivo"
                      placeholderTextColor="rgba(255, 255, 255, 0.4)"
                    />
                  </View>
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={styles.label}>Tipo</Text>
                    <View style={styles.staticField}>
                      <TextInput
                        style={{ color: '#fff', fontSize: 14 }}
                        value={power.type}
                        onChangeText={(val) => updatePower(index, 'type', val)}
                        placeholder="passive / active / special"
                        placeholderTextColor="rgba(255, 255, 255, 0.4)"
                      />
                    </View>
                  </View>
                </View>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Descrição</Text>
                  <TextInput
                    style={[styles.input, styles.multilineInput]}
                    value={power.description}
                    onChangeText={(val) => updatePower(index, 'description', val)}
                    placeholder="O que a habilidade faz..."
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                    multiline
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        {/* DETAILS TAB */}
        {currentTab === 'details' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Campanha</Text>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Nome da Campanha</Text>
              <TextInput
                style={styles.input}
                value={editedChar.campaign?.name}
                onChangeText={(val) =>
                  setEditedChar({
                    ...editedChar,
                    campaign: { ...editedChar.campaign, name: val },
                  })
                }
                placeholder="Ex: Fim dos Tempos"
                placeholderTextColor="rgba(255, 255, 255, 0.4)"
              />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Mestre</Text>
              <TextInput
                style={styles.input}
                value={editedChar.campaign?.master}
                onChangeText={(val) =>
                  setEditedChar({
                    ...editedChar,
                    campaign: { ...editedChar.campaign, master: val },
                  })
                }
                placeholder="Nome do Mestre"
                placeholderTextColor="rgba(255, 255, 255, 0.4)"
              />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Outros Jogadores</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                value={editedChar.campaign?.otherPlayers}
                onChangeText={(val) =>
                  setEditedChar({
                    ...editedChar,
                    campaign: { ...editedChar.campaign, otherPlayers: val },
                  })
                }
                placeholder="Liste os outros jogadores..."
                placeholderTextColor="rgba(255, 255, 255, 0.4)"
                multiline
              />
            </View>

            <Text style={styles.sectionTitle}>História / Background</Text>
            <TextInput
              style={[styles.input, styles.multilineInput, { minHeight: 120 }]}
              value={editedChar.background}
              onChangeText={(val) => setEditedChar({ ...editedChar, background: val })}
              placeholder="História do seu personagem..."
              placeholderTextColor="rgba(255, 255, 255, 0.4)"
              multiline
            />

            <Text style={styles.sectionTitle}>Notas da Ficha</Text>
            <TextInput
              style={[styles.input, styles.multilineInput, { minHeight: 120 }]}
              value={editedChar.notes}
              onChangeText={(val) => setEditedChar({ ...editedChar, notes: val })}
              placeholder="Anotações gerais da ficha..."
              placeholderTextColor="rgba(255, 255, 255, 0.4)"
              multiline
            />
          </View>
        )}
      </ScrollView>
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
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerBtn: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  tabContainer: {
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  tabScrollView: {
    paddingHorizontal: 8,
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#ea580c',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
  },
  tabTextActive: {
    color: '#fb923c',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fb923c',
    marginTop: 16,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  formGroup: {
    marginBottom: 14,
  },
  label: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#fff',
    fontSize: 14,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ea580c',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  staticField: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  staticFieldText: {
    color: '#fb923c',
    fontWeight: 'bold',
    fontSize: 14,
  },
  deleteButton: {
    flexDirection: 'row',
    backgroundColor: '#ef4444',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    gap: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  // Resistance table
  resistanceHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    paddingBottom: 6,
    marginBottom: 8,
  },
  tableTh: {
    color: '#fb923c',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 4,
    textAlign: 'center',
  },
  resistanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 6,
  },
  tableTd: {
    fontSize: 12,
    paddingHorizontal: 4,
  },
  tableInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  // Attributes
  attributeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(234, 88, 12, 0.05)',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(234, 88, 12, 0.1)',
  },
  attributeLabel: {
    flex: 1,
  },
  attributeName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  attributeMod: {
    fontSize: 12,
    color: '#fb923c',
    fontWeight: '600',
    marginTop: 2,
  },
  attributeControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  attributeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ea580c',
    justifyContent: 'center',
    alignItems: 'center',
  },
  attributeValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    minWidth: 30,
    textAlign: 'center',
  },
  // Skills list
  skillsHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    paddingBottom: 6,
    marginBottom: 8,
    marginTop: 12,
  },
  skillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 8,
  },
  skillNameText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  specializationInput: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(234, 88, 12, 0.4)',
    color: '#fb923c',
    fontSize: 10,
    paddingVertical: 2,
    marginTop: 2,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#ea580c',
    borderColor: '#ea580c',
  },
  // Cards
  cardContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitleInput: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 4,
  },
  removeBtn: {
    padding: 4,
    marginLeft: 8,
  },
});
