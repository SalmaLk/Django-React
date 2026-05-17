import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { fetchOffers } from './src/api';

export default function App() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOffers()
      .then((data) => setOffers(Array.isArray(data) ? data : (data.results ?? [])))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#7F56D9" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.error}>Erreur : {error}</Text>
        <Text style={styles.hint}>
          Vérifiez que le backend tourne sur 0.0.0.0:8000 et que l'IP dans src/api.js est correcte.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Offres de stage</Text>
      <FlatList
        data={offers}
        keyExtractor={(item) => String(item.id ?? item.id_offre)}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={<Text style={styles.empty}>Aucune offre disponible.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.titre ?? item.title ?? '—'}</Text>
            <Text style={styles.cardSub}>
              {item.entreprise?.nom_entreprise ?? item.entreprise ?? ''}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#f8f9fa', paddingHorizontal: 16 },
  center:     { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title:      { fontSize: 22, fontWeight: '800', color: '#1e293b', marginVertical: 20 },
  error:      { color: '#ef4444', fontSize: 16, textAlign: 'center', marginBottom: 8 },
  hint:       { color: '#64748b', fontSize: 13, textAlign: 'center' },
  empty:      { color: '#94a3b8', textAlign: 'center', marginTop: 40 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle:  { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  cardSub:    { fontSize: 13, color: '#64748b', marginTop: 4 },
});
