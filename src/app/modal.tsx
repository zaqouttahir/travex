import { ArrowLeft02Icon, ArrowRight04Icon, CircleArrowLeft02Icon, CircleArrowLeftRightIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useCallback, useEffect, useState } from 'react'
import { View, Text, Pressable, Dimensions, StyleSheet } from 'react-native'
import { LineChart } from 'react-native-chart-kit'
import { SafeAreaView } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'
import Loader from '../components/Loader'

type Params = {
    from: string
    to: string
}
export default function CurrencyRateCharScreen() {

    const { from, to } = useLocalSearchParams<Params>()
    const [isLoading, setIsLoading] = useState(false)
    const [rates, setRates] = useState<number[]>([])
    const [currentRate, setCurrentRate] = useState<number | null>(null)

    const screenWidth = Dimensions.get('screen').width


    const getLast30Days = useCallback(() => {
        const start = new Date()
        const end = new Date()
        start.setDate(end.getDate() - 30)
        const format = (d: Date) => d.toISOString().split("T")[0]
        return { start: format(start), end: format(end) }
    }, [])

    const fetchRates = useCallback(async (from: string, to: string): Promise<void> => {
        const { start, end } = getLast30Days()
        setIsLoading(true)
        try {
            const res = await fetch(`https://api.frankfurter.dev/v1/${start}..${end}?from=${from}&to=${to}`)
            const data = await res.json()
            const values = Object.values(data.rates).map((r: any) => r[to])
            setRates(values)
            setCurrentRate(values[values.length - 1])
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: `can't fetch rates for ${from} currency`
            })
        } finally {
            setIsLoading(false)
        }

    }, [getLast30Days])

    useEffect(() => {
        if (from && to) {
            fetchRates(from, to)
        }
    }, [from, to, fetchRates])


    if (isLoading) {
        return <Loader />
    }

    return (
        <SafeAreaView style={styles.container}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
                <HugeiconsIcon icon={ArrowLeft02Icon} size={28} color={'#27272a'} />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 30 }}>
                <View style={{ gap: 5 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3}}>
                        <Text style={{ fontWeight: 500, fontSize: 24 }}>{from} </Text>
                        <Text><HugeiconsIcon icon={CircleArrowLeftRightIcon} size={26}       strokeWidth={2} color={'#10b981'} /> </Text>
                        <Text style={{ fontWeight: 500, fontSize: 24 }}>{to}</Text>
                    </View>
                    <Text style={{ color: '#a1a1aa' }}>Last 30 Days Trend</Text>
                </View>
                {rates.length > 0 &&
                    <LineChart
                        data={{
                            labels: [],
                            datasets: [
                                {
                                    data: rates
                                }
                            ]
                        }}
                        width={screenWidth - 20} // from react-native
                        height={320}
                        yAxisInterval={1} // optional, defaults to 1
                        chartConfig={{
                            backgroundColor: "#047857",
                            backgroundGradientFrom: "#047857",
                            backgroundGradientTo: "#34d399",
                            decimalPlaces: 2, // optional, defaults to 2dp
                            color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                            style: {
                                borderRadius: 16
                            },
                            propsForDots: {
                                r: "6",
                                strokeWidth: "2",
                                stroke: "#10b981"
                            }
                        }}
                        bezier
                        style={{
                            marginHorizontal: 'auto',
                            borderRadius: 16
                        }}
                    />
                }
                {currentRate && currentRate > 0 && (
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                        <Text style={styles.rateTxt}>100 {from}</Text>
                        <Text style={styles.rateTxt}>=</Text>
                        <Text style={styles.rateTxt}>{(currentRate * 100).toFixed(3)} {to}</Text>
                    </View>
                )}
            </View>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 12, paddingTop: 20 },
    backBtn: {backgroundColor: '#e4e4e7', alignSelf: 'flex-start', padding: 2, borderRadius: 50},
    rateTxt: { fontSize: 18, fontWeight: 500, color: '#10b981' }
})