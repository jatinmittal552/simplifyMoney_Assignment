import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TrendingUp, TrendingDown, Clock } from 'lucide-react-native';
import { Metal, MetalPrice } from '@/types/metal';
import { LoadingSkeleton } from './LoadingSkeleton';

interface MetalTileProps {
  metal: Metal;
  price?: MetalPrice;
  loading?: boolean;
  onPress: () => void;
  index: number;
}

const { width } = Dimensions.get('window');
const tileWidth = (width - 48) / 2; // 48 = 16 padding * 2 + 16 gap

export const MetalTile: React.FC<MetalTileProps> = ({
  metal,
  price,
  loading,
  onPress,
  index,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Staggered entrance animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      delay: index * 150,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Subtle pulse animation when price updates
    if (price && !loading) {
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [price, loading, index]);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => onPress());
  };

  if (loading || !price) {
    return (
      <Animated.View 
        style={[
          styles.container, 
          { width: tileWidth, transform: [{ scale: scaleAnim }] }
        ]}
      >
        <LinearGradient colors={metal.color} style={styles.gradient}>
          <LoadingSkeleton />
        </LinearGradient>
      </Animated.View>
    );
  }

  const isPositive = price.change >= 0;
  const timestamp = new Date(price.timestamp);

  return (
    <Animated.View 
      style={[
        styles.container, 
        { 
          width: tileWidth, 
          transform: [
            { scale: Animated.multiply(scaleAnim, pulseAnim) }
          ] 
        }
      ]}
    >
      <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
        <LinearGradient colors={metal.color} style={styles.gradient}>
          <View style={styles.header}>
            <View>
              <Text style={styles.metalName}>{metal.name}</Text>
              <Text style={styles.metalSymbol}>{metal.symbol}</Text>
            </View>
            <View style={styles.unitBadge}>
              <Text style={styles.unitText}>/{metal.unit}</Text>
            </View>
          </View>
          
          <View style={styles.priceContainer}>
            <Text style={styles.price}>${price.price.toFixed(2)}</Text>
            <View style={[styles.changeContainer, isPositive ? styles.positiveChange : styles.negativeChange]}>
              {isPositive ? <TrendingUp size={12} color="#fff" /> : <TrendingDown size={12} color="#fff" />}
              <Text style={styles.changeText}>
                {isPositive ? '+' : ''}{price.change.toFixed(2)}
              </Text>
            </View>
          </View>
          
          <View style={styles.footer}>
            <View style={styles.timeContainer}>
              <Clock size={10} color="rgba(255, 255, 255, 0.8)" />
              <Text style={styles.timeText}>
                {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            <Text style={[styles.percentText, isPositive ? styles.positivePercent : styles.negativePercent]}>
              {isPositive ? '+' : ''}{price.changePercent.toFixed(2)}%
            </Text>
          </View>

          <View style={styles.priceRange}>
            <View style={styles.rangeItem}>
              <Text style={styles.rangeLabel}>H</Text>
              <Text style={styles.rangeValue}>${price.high.toFixed(2)}</Text>
            </View>
            <View style={styles.rangeDivider} />
            <View style={styles.rangeItem}>
              <Text style={styles.rangeLabel}>L</Text>
              <Text style={styles.rangeValue}>${price.low.toFixed(2)}</Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    marginRight: 16,
  },
  gradient: {
    borderRadius: 20,
    padding: 20,
    minHeight: 200,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  metalName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 2,
  },
  metalSymbol: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  unitBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  unitText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  priceContainer: {
    marginVertical: 12,
  },
  price: {
    fontSize: 26,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  positiveChange: {
    backgroundColor: 'rgba(34, 197, 94, 0.4)',
  },
  negativeChange: {
    backgroundColor: 'rgba(239, 68, 68, 0.4)',
  },
  changeText: {
    color: '#fff',
    fontWeight: '700',
    marginLeft: 4,
    fontSize: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
    marginLeft: 4,
  },
  percentText: {
    fontSize: 14,
    fontWeight: '700',
  },
  positivePercent: {
    color: '#22c55e',
  },
  negativePercent: {
    color: '#ef4444',
  },
  priceRange: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 8,
  },
  rangeItem: {
    flex: 1,
    alignItems: 'center',
  },
  rangeDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 8,
  },
  rangeLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
    marginBottom: 2,
  },
  rangeValue: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '700',
  },
});