import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Character } from './CharacterSheet';

interface CharacterListProps {
  characters: Character[];
  onSelectCharacter: (char: Character) => void;
  onNewCharacter: () => void;
  onLogout: () => void;
}

export default function CharacterList({
  characters,
  onSelectCharacter,
  onNewCharacter,
  onLogout,
}: CharacterListProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Minhas Fichas</Text>
          <Text style={styles.subtitle}>{characters.length} personagem(ns)</Text>
        </View>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={onLogout}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="logout" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {characters.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyContainer}
          showsVerticalScrollIndicator={false}
        >
          <MaterialCommunityIcons
            name="file-document"
            size={64}
            color="rgba(255, 255, 255, 0.2)"
            style={styles.emptyIcon}
          />
          <Text style={styles.emptyTitle}>Nenhuma ficha criada</Text>
          <Text style={styles.emptySubtitle}>Crie sua primeira ficha de personagem</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={onNewCharacter}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="plus" size={20} color="#fff" />
            <Text style={styles.createButtonText}>Criar Primeira Ficha</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <View style={styles.listContainer}>
          <TouchableOpacity
            style={styles.newCharButton}
            onPress={onNewCharacter}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="plus" size={20} color="#fff" />
            <Text style={styles.newCharButtonText}>Nova Ficha</Text>
          </TouchableOpacity>

          <FlatList
            data={characters}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            numColumns={2}
            columnWrapperStyle={styles.row}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() => onSelectCharacter(item)}
                activeOpacity={0.7}
              >
                <View style={styles.cardImage}>
                  {item.image ? (
                    <Image
                      source={{ uri: item.image }}
                      style={styles.image}
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <MaterialCommunityIcons
                        name="file-document"
                        size={48}
                        color="rgba(255, 255, 255, 0.3)"
                      />
                    </View>
                  )}
                  <View style={styles.cardBadge}>
                    <Text style={styles.cardBadgeText}>Tormenta RPG</Text>
                  </View>
                </View>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.cardInfo}>
                    Nível {item.level} • {item.class}
                  </Text>
                  <View style={styles.hpBarContainer}>
                    <View style={styles.hpBarBackground}>
                      <View
                        style={[
                          styles.hpBarFill,
                          {
                            width: `${(item.hp.current / item.hp.max) * 100}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.hpText}>
                      {item.hp.current}/{item.hp.max}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.grid}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e293b',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#0f172a',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#fb923c',
  },
  logoutButton: {
    padding: 8,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  newCharButton: {
    flexDirection: 'row',
    backgroundColor: '#ea580c',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  newCharButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  grid: {
    paddingBottom: 16,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  card: {
    flex: 1,
    marginHorizontal: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardImage: {
    height: 160,
    backgroundColor: '#ea580c',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#c85e0c',
  },
  cardBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  cardBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  cardInfo: {
    fontSize: 12,
    color: '#fb923c',
    marginBottom: 8,
  },
  hpBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hpBarBackground: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  hpBarFill: {
    height: '100%',
    backgroundColor: '#10b981',
  },
  hpText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: 'rgba(251, 146, 60, 0.6)',
    marginBottom: 24,
  },
  createButton: {
    flexDirection: 'row',
    backgroundColor: '#ea580c',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});
