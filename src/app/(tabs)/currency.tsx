import { View, Text, FlatList, Pressable, StyleSheet, RefreshControl } from 'react-native'
import { getFlagEmoji } from '../../utils'
import { useEffect, useState } from 'react'
import type { Currency } from '.'
import Toast from 'react-native-toast-message'
import Loader from '../../components/Loader'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { HugeiconsIcon } from '@hugeicons/react-native'
import { ArrowRight04Icon, EqualSignCircleFreeIcons, EqualSignFreeIcons } from '@hugeicons/core-free-icons'
import { router } from 'expo-router'

export default function CurrencyScreen() {

  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [selectedCurrency, setSelectedCurrency] = useState<string>('AUD')
  const [rates, setRates] = useState<{ code: string, value: number }[]>([])
  const [refreshing, setRefreshing] = useState<boolean>(false)


  const insets = useSafeAreaInsets()

  useEffect(() => {
    fetchCurrencies()
  }, [])

  useEffect(() => {
    const autoFetchRates = async () => {
      await fetchRates(selectedCurrency)

    }
    autoFetchRates()
  }, [selectedCurrency])

  const fetchCurrencies = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('https://api.frankfurter.dev/v1/currencies')
      const data = await res.json()
      if (res.status === 200) {
        const result = Object.entries(data).map(([code, name]) => ({
          code,
          name: name as string,
          flag: getFlagEmoji(code)
        }))
        setCurrencies(result)
      }
      else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Something went wrong, check your connection',
          position: 'bottom'
        })
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'fetching currencies',
        position: 'bottom'
      })
    }
    finally {
      setIsLoading(false)
    }
  }

  const fetchRates = async (baseCode: string) => {
    try {
      setIsLoading(true)
      const res = await fetch(`https://api.frankfurter.dev/v1/latest?base=${baseCode}`)
      const data = await res.json()

      if (res.ok) {
        const result = Object.entries(data?.rates).map(([code, value]) => ({
          code: code as string,
          value: value as number
        }))
        setRates(result)
      }

    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: `could'nt fetch rates, try again`
      })
    }
    finally {
      setIsLoading(false)
    }

  }

  const onRefresh = async () => {
    setRefreshing(true)
    await fetchRates(selectedCurrency)
    setRefreshing(false)

  }
  if (isLoading) {
    return <Loader />

  }
  return (
    <SafeAreaView style={{ flex: 1, gap: 20 }}>
      <View style={styles.header}>
        <Text style={styles.headerTxt}>Currency Pairings</Text>
      </View>
    <View>
    <FlatList
        data={currencies}
        keyExtractor={item => item.code}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ columnGap: 10, paddingHorizontal: 6 }}
        renderItem={({ item }) => <CurrencyItem item={item} selectedCurrency={selectedCurrency} setSelectedCurrency={setSelectedCurrency} onPress={(codeBase: string) => fetchRates(codeBase)} />}
      />
    </View>
      <View style={{flex: 1}}>
      <FlatList
        data={rates}
        keyExtractor={(item) => item.code}
        renderItem={({ item }) => <RateItem item={item} currentCurrency={selectedCurrency} />}
        contentContainerStyle={{ paddingHorizontal: 6, rowGap: 8 }}
        showsVerticalScrollIndicator={false}

      refreshControl={
      <RefreshControl 
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
      }

      />
      </View>

    </SafeAreaView>
  )
}

type CurrencyItemProps = {
  item: Currency,
  selectedCurrency: any
  setSelectedCurrency: (code: string) => void
  onPress: (codeBase: string) => void
}

function CurrencyItem({ item, selectedCurrency, setSelectedCurrency, onPress }: CurrencyItemProps) {
  return <Pressable style={[selectedCurrency === item.code ? { backgroundColor: '#059669' } : { backgroundColor: '#fff' }, styles.item]}
    onPress={() => {
      setSelectedCurrency(item.code)
      onPress(item.code)
    }}
  >
    <View style={{ flexDirection: 'row', gap: 2 }}>
      <Text>{item.flag}</Text>
      <Text style={[{ fontWeight: 600 }, selectedCurrency === item.code && { color: '#fff' }]}>{item.code}</Text>
    </View>
  </Pressable>

}

function RateItem({ item, currentCurrency }: { item: { code: string, value: number }, currentCurrency: string }) {
  return <Pressable onPress={() => router.push({ pathname: 'modal', params: { from: currentCurrency, to: item.code } })} style={styles.rateItem}>
    <View style={{ flexDirection: 'row', gap: 2 }}>
      <Text>{getFlagEmoji(item.code)}</Text>
      <Text style={{ fontWeight: '500' }}>{item.code}</Text>
    </View>
    <View style={styles.flexRow}>
      <View style={styles.flexRow}>
        <Text style={{ fontWeight: 500, fontSize: 15 }}>100</Text>
        <Text style={{ fontWeight: 500, fontSize: 15 }}>{currentCurrency}</Text>
      </View>
      <Text style={{ fontSize: 18, fontWeight: 500 }}>
        =
      </Text>
      <View style={styles.flexRow}>
        <Text style={{ fontWeight: 500, fontSize: 15 }}>
          {(item.value * 100).toFixed(2)}

        </Text>
      </View>

    </View>
  </Pressable>
}
const styles = StyleSheet.create({
  header: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  headerTxt: {
    fontSize: 20,
    fontWeight: 500
  },
  item: {
    fontWeight: 600,
    borderColor: '#222',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  rateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 4,
    paddingVertical: 8,
    borderRadius: 6
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3
  }
})