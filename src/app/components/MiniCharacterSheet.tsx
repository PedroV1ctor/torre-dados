import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Character, tormentaSkills, attributeNames } from './CharacterSheet';

interface MiniCharacterSheetProps {
  character: Character;
  onClose: () => void;
  onOpenFull: () => void;
  onSave: (char: Character) => void;
}

export default function MiniCharacterSheet({
  character,
  onClose,
  onOpenFull,
  onSave,
}: MiniCharacterSheetProps) {
  const [editedChar, setEditedChar] = useState<Character>(character);
  const [editingBasics, setEditingBasics] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);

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

  const getSkillDisplayName = (skillName: string) => {
    const skill = editedChar.skills[skillName];
    if (skill?.specialization && (skillName.includes('Ofício') || skillName.includes('Conhecimento') || skillName.includes('Atuação'))) {
      return `${skillName} (${skill.specialization})`;
    }
    return skillName;
  };

  const handleHPChange = (change: number) => {
    const newHP = Math.max(0, Math.min(editedChar.hp.max, editedChar.hp.current + change));
    const updated = { ...editedChar, hp: { ...editedChar.hp, current: newHP } };
    setEditedChar(updated);
    onSave(updated);
  };

  const handleManaChange = (change: number) => {
    const newMana = Math.max(0, Math.min(editedChar.mana.max, editedChar.mana.current + change));
    const updated = { ...editedChar, mana: { ...editedChar.mana, current: newMana } };
    setEditedChar(updated);
    onSave(updated);
  };

  const handleBasicsUpdate = () => {
    onSave(editedChar);
    setEditingBasics(false);
  };

  const attributeKeys = [
    { key: 'strength', name: 'FOR', icon: 'arm-flex' },
    { key: 'dexterity', name: 'DES', icon: 'speedometer' },
    { key: 'constitution', name: 'CON', icon: 'heart' },
    { key: 'intelligence', name: 'INT', icon: 'brain' },
    { key: 'wisdom', name: 'SAB', icon: 'eye' },
    { key: 'charisma', name: 'CAR', icon: 'star' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setEditingBasics(!editingBasics)}
          >
            <MaterialCommunityIcons name="pencil" size={16} color="#fff" />
            <Text style={styles.actionButtonText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.actionButtonAccent]} onPress={onOpenFull}>
            <Text style={styles.actionButtonText}>Ficha Completa</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Card & Info */}
        <View style={styles.profileCard}>
          <View style={styles.imageContainer}>
            {editedChar.image ? (
              <Image source={{ uri: editedChar.image }} style={styles.charImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <MaterialCommunityIcons name="camera" size={32} color="rgba(255, 255, 255, 0.3)" />
              </View>
            )}
          </View>
          
          <View style={styles.profileInfo}>
            {editingBasics ? (
              <View style={styles.quickForm}>
                <TextInput
                  style={styles.quickInput}
                  value={editedChar.name}
                  onChangeText={(val) => setEditedChar({ ...editedChar, name: val })}
                  placeholder="Nome"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />
                <View style={styles.row}>
                  <TextInput
                    style={[styles.quickInput, { flex: 0.4, marginRight: 8 }]}
                    value={editedChar.level.toString()}
                    onChangeText={(val) => setEditedChar({ ...editedChar, level: parseInt(val) || 1 })}
                    keyboardType="number-pad"
                    placeholder="Nível"
                    placeholderTextColor="rgba(255,255,255,0.4)"
                  />
                  <TextInput
                    style={[styles.quickInput, { flex: 1 }]}
                    value={editedChar.class}
                    onChangeText={(val) => setEditedChar({ ...editedChar, class: val })}
                    placeholder="Classe"
                    placeholderTextColor="rgba(255,255,255,0.4)"
                  />
                </View>
                <TextInput
                  style={styles.quickInput}
                  value={editedChar.race}
                  onChangeText={(val) => setEditedChar({ ...editedChar, race: val })}
                  placeholder="Raça"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />
                <TouchableOpacity style={styles.saveQuickBtn} onPress={handleBasicsUpdate}>
                  <Text style={styles.saveQuickBtnText}>Salvar Info</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <Text style={styles.charName} numberOfLines={1}>{editedChar.name || 'Personagem Sem Nome'}</Text>
                <Text style={styles.charSub}>
                  Nível {editedChar.level} • {editedChar.class || 'Classe'}
                </Text>
                <Text style={styles.charRace}>{editedChar.race || 'Raça'}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Quick HP & Mana controls */}
        <View style={styles.quickStatusContainer}>
          {/* HP Card */}
          <View style={[styles.statusCard, styles.hpCard]}>
            <View style={styles.statusHeader}>
              <MaterialCommunityIcons name="heart" size={18} color="#ef4444" />
              <Text style={styles.statusLabel}>Pontos de Vida</Text>
            </View>
            <View style={styles.statusControlRow}>
              <TouchableOpacity style={styles.counterBtn} onPress={() => handleHPChange(-1)}>
                <Text style={styles.counterBtnText}>-</Text>
              </TouchableOpacity>
              <View style={styles.statusValContainer}>
                <Text style={styles.statusCurrent}>{editedChar.hp.current}</Text>
                <Text style={styles.statusMax}>/ {editedChar.hp.max}</Text>
              </View>
              <TouchableOpacity style={[styles.counterBtn, styles.counterBtnPlus]} onPress={() => handleHPChange(1)}>
                <Text style={styles.counterBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.max(0, Math.min(100, (editedChar.hp.current / editedChar.hp.max) * 100))}%`,
                    backgroundColor: '#ef4444',
                  },
                ]}
              />
            </View>
          </View>

          {/* Mana Card */}
          <View style={[styles.statusCard, styles.manaCard]}>
            <View style={styles.statusHeader}>
              <MaterialCommunityIcons name="lightning-bolt" size={18} color="#3b82f6" />
              <Text style={styles.statusLabel}>Pontos de Mana</Text>
            </View>
            <View style={styles.statusControlRow}>
              <TouchableOpacity style={styles.counterBtn} onPress={() => handleManaChange(-1)}>
                <Text style={styles.counterBtnText}>-</Text>
              </TouchableOpacity>
              <View style={styles.statusValContainer}>
                <Text style={styles.statusCurrent}>{editedChar.mana.current}</Text>
                <Text style={styles.statusMax}>/ {editedChar.mana.max}</Text>
              </View>
              <TouchableOpacity style={[styles.counterBtn, styles.counterBtnPlus]} onPress={() => handleManaChange(1)}>
                <Text style={styles.counterBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.max(0, Math.min(100, (editedChar.mana.current / editedChar.mana.max) * 100))}%`,
                    backgroundColor: '#3b82f6',
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Combat Quick Stats */}
        <View style={styles.gridStats}>
          <View style={styles.statBox}>
            <MaterialCommunityIcons name="shield" size={20} color="#fb923c" />
            <Text style={styles.statLabelText}>Defesa</Text>
            <Text style={styles.statValueText}>{editedChar.defense}</Text>
          </View>
          <View style={styles.statBox}>
            <MaterialCommunityIcons name="lightning-bolt" size={20} color="#fbbf24" />
            <Text style={styles.statLabelText}>Iniciativa</Text>
            <Text style={styles.statValueText}>+{editedChar.initiative}</Text>
          </View>
          <View style={styles.statBox}>
            <MaterialCommunityIcons name="run" size={20} color="#10b981" />
            <Text style={styles.statLabelText}>Movimento</Text>
            <Text style={styles.statValueText}>{editedChar.movement}m</Text>
          </View>
        </View>

        {/* Money Display */}
        {editedChar.money && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💰 Tesouro</Text>
            <View style={styles.moneyGrid}>
              {[
                { label: 'TC', val: editedChar.money.tc, color: '#b45309' },
                { label: 'TP', val: editedChar.money.tp, color: '#94a3b8' },
                { label: 'TO', val: editedChar.money.to, color: '#fbbf24' },
                { label: 'TL', val: editedChar.money.tl, color: '#22d3ee' },
              ].map((m) => (
                <View key={m.label} style={styles.moneyBox}>
                  <Text style={[styles.moneyLabelText, { color: m.color }]}>{m.label}</Text>
                  <Text style={styles.moneyValText}>{m.val || 0}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Attributes Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Atributos</Text>
          <View style={styles.attributesGrid}>
            {attributeKeys.map((attr) => {
              const val = editedChar.attributes[attr.key as keyof typeof editedChar.attributes] || 10;
              return (
                <View key={attr.key} style={styles.attrItem}>
                  <MaterialCommunityIcons name={attr.icon} size={16} color="#fb923c" style={styles.attrIcon} />
                  <Text style={styles.attrLabel}>{attr.name}</Text>
                  <Text style={styles.attrVal}>{val}</Text>
                  <Text style={styles.attrMod}>{calculateModifier(val)}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Attacks List */}
        {editedChar.attacks && editedChar.attacks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚔️ Ataques</Text>
            <View style={styles.listContainer}>
              {editedChar.attacks.map((attack, idx) => (
                <View key={idx} style={styles.listItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.listItemTitle}>{attack.name}</Text>
                    <Text style={styles.listItemSub}>Dano: {attack.damage}</Text>
                  </View>
                  <Text style={styles.listItemRight}>
                    {attack.bonus >= 0 ? '+' : ''}
                    {attack.bonus}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Spells List */}
        {editedChar.spells && editedChar.spells.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔮 Magias</Text>
            <View style={styles.listContainer}>
              {editedChar.spells.map((spell, idx) => (
                <View key={idx} style={[styles.listItem, { flexDirection: 'column', alignItems: 'stretch' }]}>
                  <View style={styles.spellHeaderRow}>
                    <Text style={styles.listItemTitle}>{spell.name}</Text>
                    <Text style={styles.spellCostText}>{spell.manaCost} PM</Text>
                  </View>
                  {spell.description ? (
                    <Text style={styles.spellDescText} numberOfLines={2}>
                      {spell.description}
                    </Text>
                  ) : null}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Skills Collapsible List */}
        <View style={[styles.section, { marginBottom: 40 }]}>
          <View style={styles.skillHeaderRow}>
            <Text style={styles.sectionTitle}>Perícias</Text>
            <TouchableOpacity onPress={() => setShowAllSkills(!showAllSkills)}>
              <Text style={styles.toggleText}>
                {showAllSkills ? 'Ver Menos' : 'Ver Todas'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.listContainer}>
            {(showAllSkills ? tormentaSkills : tormentaSkills.slice(0, 6)).map((skill) => {
              const total = calculateSkillTotal(skill.name, skill.attribute);
              const displayName = getSkillDisplayName(skill.name);
              return (
                <View key={skill.name} style={styles.skillItem}>
                  <Text style={styles.skillItemLabel} numberOfLines={1}>
                    {displayName}
                  </Text>
                  <Text style={styles.skillItemVal}>{total}</Text>
                </View>
              );
            })}
          </View>
        </View>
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#475569',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  actionButtonAccent: {
    backgroundColor: '#ea580c',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  profileCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    alignItems: 'center',
  },
  imageContainer: {
    width: 72,
    height: 72,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#c85e0c',
  },
  charImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
    minWidth: 0,
  },
  charName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  charSub: {
    fontSize: 13,
    color: '#fb923c',
    fontWeight: '600',
  },
  charRace: {
    fontSize: 12,
    color: '#cbd5e1',
    marginTop: 2,
  },
  quickForm: {
    gap: 6,
  },
  quickInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 6,
    color: '#fff',
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexShrink: 1,
    minWidth: 0,
  },
  row: {
    flexDirection: 'row',
  },
  saveQuickBtn: {
    backgroundColor: '#10b981',
    borderRadius: 6,
    alignItems: 'center',
    paddingVertical: 6,
    marginTop: 2,
  },
  saveQuickBtnText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  // HP & Mana Counters
  quickStatusContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  statusCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  hpCard: {
    borderColor: 'rgba(239, 68, 68, 0.2)',
    backgroundColor: 'rgba(239, 68, 68, 0.02)',
  },
  manaCard: {
    borderColor: 'rgba(59, 130, 246, 0.2)',
    backgroundColor: 'rgba(59, 130, 246, 0.02)',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#cbd5e1',
  },
  statusControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  counterBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#475569',
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterBtnPlus: {
    backgroundColor: '#ea580c',
  },
  counterBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusValContainer: {
    alignItems: 'center',
  },
  statusCurrent: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  statusMax: {
    fontSize: 9,
    color: '#94a3b8',
    marginTop: 1,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
  },
  // Quick secondary stats
  gridStats: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  statLabelText: {
    fontSize: 10,
    color: '#94a3b8',
    marginVertical: 2,
  },
  statValueText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  // Section Titles
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fb923c',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  // Money
  moneyGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  moneyBox: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  moneyLabelText: {
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  moneyValText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
  // Attributes
  attributesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  attrItem: {
    width: '48%',
    backgroundColor: 'rgba(234, 88, 12, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(234, 88, 12, 0.15)',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  attrIcon: {
    marginBottom: 2,
  },
  attrLabel: {
    fontSize: 9,
    color: '#fb923c',
    fontWeight: '600',
  },
  attrVal: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#fff',
    marginVertical: 1,
  },
  attrMod: {
    fontSize: 10,
    color: '#fb923c',
    fontWeight: '700',
  },
  // Lists (Attacks, spells, skills)
  listContainer: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  listItemTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  listItemSub: {
    color: '#cbd5e1',
    fontSize: 11,
    marginTop: 2,
  },
  listItemRight: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fbbf24',
  },
  spellHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  spellCostText: {
    fontSize: 10,
    backgroundColor: '#2563eb',
    color: '#fff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontWeight: 'bold',
  },
  spellDescText: {
    fontSize: 11,
    color: '#94a3b8',
    lineHeight: 14,
  },
  skillHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 11,
    color: '#fb923c',
    fontWeight: '600',
    padding: 4,
  },
  skillItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  skillItemLabel: {
    color: '#94a3b8',
    fontSize: 12,
    flex: 1,
  },
  skillItemVal: {
    color: '#fbbf24',
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 8,
  },
});
