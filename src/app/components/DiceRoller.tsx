import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Animated,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const diceTypes = [
  { name: 'd4', sides: 4 },
  { name: 'd6', sides: 6 },
  { name: 'd8', sides: 8 },
  { name: 'd10', sides: 10 },
  { name: 'd12', sides: 12 },
  { name: 'd20', sides: 20 },
  { name: 'd100', sides: 100 },
];

export default function DiceRoller() {
  const [selectedDice, setSelectedDice] = useState<number>(20);
  const [quantity, setQuantity] = useState<number>(1);
  const [modifier, setModifier] = useState<number>(0);
  const [result, setResult] = useState<number | null>(null);
  const [rolls, setRolls] = useState<number[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const [history, setHistory] = useState<Array<{ formula: string; result: number; time: Date }>>([]);

  const rollDice = () => {
    setIsRolling(true);
    const diceRolls: number[] = [];
    let total = 0;

    for (let i = 0; i < quantity; i++) {
      const roll = Math.floor(Math.random() * selectedDice) + 1;
      diceRolls.push(roll);
      total += roll;
    }

    total += modifier;

    setTimeout(() => {
      setRolls(diceRolls);
      setResult(total);
      setIsRolling(false);

      const formula = `${quantity}d${selectedDice}${
        modifier !== 0 ? (modifier > 0 ? `+${modifier}` : `${modifier}`) : ''
      }`;
      setHistory((prev) => [
        { formula, result: total, time: new Date() },
        ...prev.slice(0, 19),
      ]);
    }, 400);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>🎲 Rolagem de Dados</Text>

          {/* Result Display */}
          {result !== null && !isRolling && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultLabel}>Resultado</Text>
              <Text style={styles.resultValue}>{result}</Text>
              {rolls.length > 0 && (
                <View style={styles.diceList}>
                  <Text style={styles.diceLabel}>Dados:</Text>
                  <View style={styles.diceRow}>
                    {rolls.map((roll, idx) => (
                      <View key={idx} style={styles.diceItem}>
                        <Text style={styles.diceValue}>{roll}</Text>
                      </View>
                    ))}
                    {modifier !== 0 && (
                      <View style={styles.modifierItem}>
                        <Text style={styles.modifierValue}>
                          {modifier > 0 ? '+' : ''}{modifier}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Dice Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tipo de Dado</Text>
            <FlatList
              data={diceTypes}
              horizontal
              scrollEnabled={false}
              keyExtractor={(item) => item.name}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.diceButton,
                    selectedDice === item.sides && styles.diceButtonActive,
                  ]}
                  onPress={() => setSelectedDice(item.sides)}
                >
                  <Text
                    style={[
                      styles.diceButtonText,
                      selectedDice === item.sides && styles.diceButtonTextActive,
                    ]}
                  >
                    {item.name}
                  </Text>
                </TouchableOpacity>
              )}
              contentContainerStyle={styles.diceButtonsContainer}
            />
          </View>

          {/* Quantity Control */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quantidade</Text>
            <View style={styles.controlContainer}>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <MaterialCommunityIcons name="minus" size={24} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.controlValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => setQuantity(quantity + 1)}
              >
                <MaterialCommunityIcons name="plus" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Modifier Control */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Modificador</Text>
            <View style={styles.controlContainer}>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => setModifier(modifier - 1)}
              >
                <MaterialCommunityIcons name="minus" size={24} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.controlValue}>{modifier > 0 ? '+' : ''}{modifier}</Text>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => setModifier(modifier + 1)}
              >
                <MaterialCommunityIcons name="plus" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Roll Button */}
          <TouchableOpacity
            style={[styles.rollButton, isRolling && styles.rollButtonDisabled]}
            onPress={rollDice}
            disabled={isRolling}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="dice-d20" size={28} color="#fff" />
            <Text style={styles.rollButtonText}>
              {isRolling ? 'Rolando...' : 'Rolar Dados'}
            </Text>
          </TouchableOpacity>

          {/* History */}
          {history.length > 0 && (
            <View style={styles.historySection}>
              <View style={styles.historyHeader}>
                <Text style={styles.sectionTitle}>Histórico</Text>
                <TouchableOpacity onPress={clearHistory}>
                  <MaterialCommunityIcons name="delete" size={20} color="#fb923c" />
                </TouchableOpacity>
              </View>
              <FlatList
                data={history}
                scrollEnabled={false}
                keyExtractor={(_, idx) => idx.toString()}
                renderItem={({ item, index }) => (
                  <View style={styles.historyItem}>
                    <View>
                      <Text style={styles.historyFormula}>{item.formula}</Text>
                      <Text style={styles.historyTime}>
                        {item.time.toLocaleTimeString('pt-BR')}
                      </Text>
                    </View>
                    <Text style={styles.historyResult}>{item.result}</Text>
                  </View>
                )}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e293b',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 24,
  },
  resultContainer: {
    backgroundColor: '#fbbf24',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#fcd34d',
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e1b4b',
    marginBottom: 4,
  },
  resultValue: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  diceList: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 8,
    padding: 12,
    width: '100%',
  },
  diceLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
  },
  diceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  diceItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  diceValue: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  modifierItem: {
    backgroundColor: '#b45309',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  modifierValue: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  diceButtonsContainer: {
    gap: 8,
  },
  diceButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  diceButtonActive: {
    backgroundColor: '#ea580c',
    borderColor: '#ea580c',
  },
  diceButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  diceButtonTextActive: {
    color: '#fff',
  },
  controlContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ea580c',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    minWidth: 60,
    textAlign: 'center',
  },
  rollButton: {
    backgroundColor: '#ea580c',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },
  rollButtonDisabled: {
    opacity: 0.6,
  },
  rollButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  historySection: {
    marginTop: 16,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#ea580c',
  },
  historyFormula: {
    color: '#fff',
    fontWeight: '600',
    marginBottom: 4,
  },
  historyTime: {
    color: '#fb923c',
    fontSize: 12,
  },
  historyResult: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

