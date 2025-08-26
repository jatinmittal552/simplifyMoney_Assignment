import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, TrendingUp, TrendingDown, Clock, Calendar, ChartBar as BarChart3 } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function MetalDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  
  const {
    symbol,
    name,
    price,
    change,
    changePercent,
    previousClose,
    previousOpen,
    high,
    low,
    timestamp,
    colors,
    unit
  } = params;

  const metalColors = JSON.parse(colors as string);
  const isPositive = parseFloat(change as string) >= 0;
  const formattedDate = new Date(timestamp as string);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const DetailCard = ({ title, children, icon }: { title: string; children: React.ReactNode; icon: React.ReactNode }) => (
    <Animated.View 
      style={[
        styles.detailsCard, 
        { 
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      <View style={styles.cardHeader}>
        {icon}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </Animated.View>
  );

  const DetailRow = ({ label, value, highlight = false, trend }: { 
    label: string; 
    value: string; 
    highlight?: boolean;
    trend?: 'up' | 'down' | 'neutral';
  }) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <View style={styles.detailValueContainer}>
        {trend && trend !== 'neutral' && (
          trend === 'up' ? 
            <TrendingUp size={14} color="#22c55e" style={styles.trendIcon} /> :
            <TrendingDown size={14} color="#ef4444" style={styles.trendIcon} />
        )}
        <Text style={[
          styles.detailValue, 
          highlight && styles.highlightValue,
          trend === 'up' && styles.positiveValue,
          trend === 'down' && styles.negativeValue,
        ]}>
          {value}
        </Text>
      </View>
    </View>
  );

  return (
    <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <Animated.View 
          style={[
            styles.header,
            { 
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#f8fafc" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{name} ({symbol})</Text>
          <View style={styles.placeholder} />
        </Animated.View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Animated.View 
            style={[
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
            ]}
          >
            <LinearGradient colors={metalColors} style={styles.priceCard}>
              <View style={styles.priceHeader}>
                <View>
                  <Text style={styles.metalName}>{name}</Text>
                  <Text style={styles.priceUnit}>Price per {unit}</Text>
                </View>
                <View style={styles.liveBadge}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
              </View>
              
              <View style={styles.priceRow}>
                <Text style={styles.currentPrice}>${parseFloat(price as string).toFixed(2)}</Text>
                <View style={[styles.changeContainer, isPositive ? styles.positiveChange : styles.negativeChange]}>
                  {isPositive ? <TrendingUp size={16} color="#fff" /> : <TrendingDown size={16} color="#fff" />}
                  <Text style={styles.changeText}>
                    {isPositive ? '+' : ''}{parseFloat(change as string).toFixed(2)} ({parseFloat(changePercent as string).toFixed(2)}%)
                  </Text>
                </View>
              </View>

              <View style={styles.priceStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>24h High</Text>
                  <Text style={styles.statValue}>${parseFloat(high as string).toFixed(2)}</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>24h Low</Text>
                  <Text style={styles.statValue}>${parseFloat(low as string).toFixed(2)}</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          <DetailCard 
            title="Market Data" 
            icon={<BarChart3 size={20} color="#f59e0b" />}
          >
            <DetailRow 
              label="Previous Close" 
              value={`$${parseFloat(previousClose as string).toFixed(2)}`}
              trend={parseFloat(price as string) > parseFloat(previousClose as string) ? 'up' : 'down'}
            />
            <DetailRow 
              label="Previous Open" 
              value={`$${parseFloat(previousOpen as string).toFixed(2)}`}
            />
            <DetailRow 
              label="Day's Range" 
              value={`$${parseFloat(low as string).toFixed(2)} - $${parseFloat(high as string).toFixed(2)}`}
              highlight
            />
            <DetailRow 
              label="Price Change" 
              value={`${isPositive ? '+' : ''}$${Math.abs(parseFloat(change as string)).toFixed(2)}`}
              trend={isPositive ? 'up' : 'down'}
            />
          </DetailCard>
          
          <DetailCard 
            title="Timing Information" 
            icon={<Clock size={20} color="#3b82f6" />}
          >
            <DetailRow label="Last Updated" value={formattedDate.toLocaleTimeString()} />
            <DetailRow label="Market Date" value={formattedDate.toLocaleDateString()} />
            <DetailRow label="Timezone" value={Intl.DateTimeFormat().resolvedOptions().timeZone} />
            <DetailRow label="Day of Week" value={formattedDate.toLocaleDateString([], { weekday: 'long' })} />
          </DetailCard>

          <DetailCard 
            title="About This Metal" 
            icon={<Calendar size={20} color="#8b5cf6" />}
          >
            <Text style={styles.infoText}>
              {getMetalInfo(symbol as string)}
            </Text>
            <View style={styles.marketStatus}>
              <View style={[styles.statusDot, styles.activeDot]} />
              <Text style={styles.statusText}>Market Open</Text>
            </View>
          </DetailCard>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const getMetalInfo = (symbol: string): string => {
  const info = {
    'XAU': 'Gold is the most prestigious precious metal, serving as a store of value and hedge against inflation. Widely used in jewelry, electronics, and as a reserve asset by central banks.',
    'XAG': 'Silver combines precious metal status with industrial utility. Essential in electronics, solar panels, medical equipment, and photography, making it both an investment and industrial commodity.',
    'XPT': 'Platinum is rarer than gold and highly valued for its catalytic properties. Primarily used in automotive catalytic converters, jewelry, and chemical processing equipment.',
    'XPD': 'Palladium is crucial for automotive emissions control and is primarily used in gasoline engine catalytic converters. Also used in electronics and dental applications.',
    'CU': 'Copper is essential for electrical wiring, plumbing, and construction. Often called "Dr. Copper" for its ability to predict economic trends due to its widespread industrial use.',
    'AL': 'Aluminum is lightweight, corrosion-resistant, and highly recyclable. Used extensively in aerospace, automotive, packaging, and construction industries.',
    'ZN': 'Zinc is primarily used for galvanizing steel to prevent corrosion. Also essential in die-casting, batteries, and as a dietary supplement.',
    'NI': 'Nickel is crucial for stainless steel production and battery manufacturing, especially for electric vehicles. Also used in coins and various alloys.'
  };
  return info[symbol as keyof typeof info] || 'A valuable metal with various industrial and investment applications.';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
    paddingBottom: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#f8fafc',
    letterSpacing: -0.3,
  },
  placeholder: {
    width: 44,
  },
  content: {
    flex: 1,
    padding: 24,
    paddingTop: 0,
  },
  priceCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  metalName: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -0.5,
  },
  priceUnit: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22c55e',
    marginRight: 6,
  },
  liveText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  currentPrice: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -1,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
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
    marginLeft: 6,
    fontSize: 14,
  },
  priceStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 16,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '800',
  },
  detailsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#f8fafc',
    marginLeft: 12,
    letterSpacing: -0.3,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  detailLabel: {
    fontSize: 16,
    color: '#94a3b8',
    fontWeight: '600',
    flex: 1,
  },
  detailValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendIcon: {
    marginRight: 6,
  },
  detailValue: {
    fontSize: 16,
    color: '#f8fafc',
    fontWeight: '700',
    textAlign: 'right',
  },
  highlightValue: {
    color: '#f59e0b',
  },
  positiveValue: {
    color: '#22c55e',
  },
  negativeValue: {
    color: '#ef4444',
  },
  infoText: {
    fontSize: 16,
    color: '#cbd5e1',
    lineHeight: 24,
    fontWeight: '500',
    marginBottom: 16,
  },
  marketStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  activeDot: {
    backgroundColor: '#22c55e',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#22c55e',
    letterSpacing: 0.5,
  },
});