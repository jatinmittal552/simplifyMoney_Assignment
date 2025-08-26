import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Alert,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MetalTile } from '@/components/MetalTile';
import { metalService } from '@/services/metalService';
import { Metal, MetalPrice } from '@/types/metal';

const METALS: Metal[] = [
  { symbol: 'XAU', name: 'Gold', color: ['#f59e0b', '#d97706'], unit: 'oz' },
  { symbol: 'XAG', name: 'Silver', color: ['#6b7280', '#4b5563'], unit: 'oz' },
  { symbol: 'XPT', name: 'Platinum', color: ['#3b82f6', '#2563eb'], unit: 'oz' },
  { symbol: 'XPD', name: 'Palladium', color: ['#8b5cf6', '#7c3aed'], unit: 'oz' },
  { symbol: 'CU', name: 'Copper', color: ['#ea580c', '#c2410c'], unit: 'lb' },
  { symbol: 'AL', name: 'Aluminum', color: ['#64748b', '#475569'], unit: 'lb' },
  { symbol: 'ZN', name: 'Zinc', color: ['#0891b2', '#0e7490'], unit: 'lb' },
  { symbol: 'NI', name: 'Nickel', color: ['#059669', '#047857'], unit: 'lb' },
];

export default function MarketsScreen() {
  const [prices, setPrices] = useState<Record<string, MetalPrice>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const router = useRouter();
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const fetchMetalPrice = async (metal: Metal) => {
    setLoading(prev => ({ ...prev, [metal.symbol]: true }));
    
    try {
      const price = await metalService.getMetalPrice(metal.symbol);
      setPrices(prev => ({ ...prev, [metal.symbol]: price }));
    } catch (error) {
      Alert.alert('Error', `Failed to fetch ${metal.name} price. Please try again.`);
    } finally {
      setLoading(prev => ({ ...prev, [metal.symbol]: false }));
    }
  };

  const fetchAllPrices = async () => {
    const fetchPromises = METALS.map(metal => fetchMetalPrice(metal));
    await Promise.allSettled(fetchPromises);
    setLastUpdated(new Date());
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllPrices();
    setRefreshing(false);
  };

  useEffect(() => {
    // Initial animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    fetchAllPrices();
  }, []);

  const handleTilePress = (metal: Metal) => {
    const priceData = prices[metal.symbol];
    if (priceData) {
      router.push({
        pathname: '/metal-details',
        params: {
          symbol: metal.symbol,
          name: metal.name,
          price: priceData.price.toString(),
          change: priceData.change.toString(),
          changePercent: priceData.changePercent.toString(),
          previousClose: priceData.previousClose.toString(),
          previousOpen: priceData.previousOpen.toString(),
          high: priceData.high.toString(),
          low: priceData.low.toString(),
          timestamp: priceData.timestamp,
          colors: JSON.stringify(metal.color),
          unit: metal.unit,
        },
      });
    }
  };

  const renderMetalTile = ({ item, index }: { item: Metal; index: number }) => {
    const animatedStyle = {
      opacity: fadeAnim,
      transform: [
        {
          translateY: slideAnim.interpolate({
            inputRange: [0, 50],
            outputRange: [0, 50],
          }),
        },
      ],
    };

    return (
      <Animated.View style={[animatedStyle, { marginBottom: 16 }]}>
        <MetalTile
          metal={item}
          price={prices[item.symbol]}
          loading={loading[item.symbol]}
          onPress={() => handleTilePress(item)}
          index={index}
        />
      </Animated.View>
    );
  };

  const MarketSummary = () => {
    const totalMetals = METALS.length;
    const loadedPrices = Object.keys(prices).length;
    const avgChange = Object.values(prices).reduce((sum, price) => sum + price.changePercent, 0) / loadedPrices || 0;
    
    return (
      <Animated.View style={[styles.summaryCard, { opacity: fadeAnim }]}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalMetals}</Text>
            <Text style={styles.summaryLabel}>Metals</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{loadedPrices}</Text>
            <Text style={styles.summaryLabel}>Live Prices</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, avgChange >= 0 ? styles.positive : styles.negative]}>
              {avgChange >= 0 ? '+' : ''}{avgChange.toFixed(2)}%
            </Text>
            <Text style={styles.summaryLabel}>Avg Change</Text>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Text style={styles.title}>Metal Markets</Text>
          <Text style={styles.subtitle}>
            Live precious metals pricing • Updated {lastUpdated.toLocaleTimeString()}
          </Text>
        </Animated.View>
        
        <MarketSummary />
        
        <FlatList
          data={METALS}
          renderItem={renderMetalTile}
          keyExtractor={(item) => item.symbol}
          numColumns={2}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#f59e0b"
              colors={['#f59e0b']}
            />
          }
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#f8fafc',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
    lineHeight: 20,
  },
  summaryCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  positive: {
    color: '#22c55e',
  },
  negative: {
    color: '#ef4444',
  },
  listContainer: {
    padding: 16,
    paddingTop: 0,
  },
});