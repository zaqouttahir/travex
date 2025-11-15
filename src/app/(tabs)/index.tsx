import { useEffect, useRef, useState } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, useColorScheme, Image, TextInput } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'
import LottieView from 'lottie-react-native';
import CurrencySelector from '../../components/CurrencySelector';
import { getFlagEmoji } from '../../utils';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowLeftRightFreeIcons, Exchange03Icon } from '@hugeicons/core-free-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Loader from '../../components/Loader';

export type Currency = {
    name: string
    code: string
    flag: string
}

export default function HomeScreen() {
    const [currencies, setCurrencies] = useState<Currency[]>([])
    const [fromCurrency, setFromCurrency] = useState('USD')
    const [toCurrency, setToCurrency] = useState('EUR')
    const [rate, setRate] = useState(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [amount, setAmount] = useState<number>(1)
    const [result, setResult] = useState('')

    const animation = useRef<LottieView>(null);

    const colorScheme = useColorScheme()

    useEffect(() => {
        fetchCurrencies()
    }, [])


    useEffect(() => {
        const fetchExchangeRate = async () => {
            if (fromCurrency === toCurrency) {
                setRate(1 as any)
                setAmount(1)
                return
            }
            if (fromCurrency && toCurrency && fromCurrency !== toCurrency) {
                setIsLoading(true)
                try {
                    const res = await fetch(`https://api.frankfurter.dev/v1/latest?from=${fromCurrency}&to=${toCurrency}`)
                    const data = await res.json()
                    if (data?.rates?.[toCurrency]) {
                        setRate(data.rates[toCurrency])
                    }
                } catch (error) {
                    setRate(null)
                    Toast.show({
                        type: 'error',
                        text1: 'Error',
                        text2: 'while getting exchange rate, try again !'
                    })
                }
                finally {
                    setIsLoading(false)
                }
            }

        }
        fetchExchangeRate()
    }, [fromCurrency, toCurrency])

    useEffect(() => {
        const timer = setTimeout(() => {
            if (rate && amount) {
                const converted = (amount * rate).toFixed(2)
                setResult(`${amount} ${fromCurrency} = ${converted} ${toCurrency}`)
            }
            else {
                setResult('')
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [amount, rate])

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

    if (isLoading) {
        return <Loader />
    }
    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={{ marginHorizontal: 'auto' }}>
                    <LottieView
                        autoPlay
                        ref={animation}
                        style={{
                            width: 200,
                            height: 150,
                        }}
                        source={require('../../../assets/Money Bag.json')}
                    />
                    <Text style={{ color: '#047857', textAlign: 'center', fontWeight: 'bold', fontSize: 20 }}>Currency Converter</Text>
                </View>
                <View style={{ marginTop: 30, gap: 12 }}>
                    <CurrencySelector label='From' currencies={currencies} currentCurrency={fromCurrency} setValue={setFromCurrency} />
                    <CurrencySelector label='To' currencies={currencies} currentCurrency={toCurrency} setValue={setToCurrency} />
                </View>
                {fromCurrency !== toCurrency &&
                    <View style={{ marginTop: 30, gap: 6 }}>
                        <Text style={{ fontWeight: 500, fontSize: 16, color:'#064e3b' }}>Amount</Text>
                        <TextInput
                            keyboardType='numeric'
                            value={amount.toString()}
                            onChangeText={txt => {
                                // auto remove chars from enterd txt 
                                const filteredTxt = txt.replace(/[^0-9.]/g, '')
                                // allow for 1 number after .
                                const parts = filteredTxt.split(".")
                                if (parts.length > 2) return

                                setAmount(+filteredTxt)
                            }}
                            style={{ padding: 8, backgroundColor: '#f7f7f7', fontSize: 18 }}

                        />
                    </View>
                }
                <LinearGradient
                    colors={['#ddfeab', '#8ee29b']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.rateContainer}>
                    <Text style={styles.rateText}>{1}</Text>
                    <Text style={styles.rateText}>{fromCurrency}</Text>
                    <Text style={{ marginHorizontal: 6 }}><HugeiconsIcon icon={ArrowLeftRightFreeIcons}
                        color="#f7f7f7" /></Text>
                    <Text style={styles.rateText} >{rate}</Text>
                    <Text style={styles.rateText} >{toCurrency}</Text>
                </LinearGradient>

                {amount > 1 && (
                    <LinearGradient
                        // Button Linear Gradient
                        colors={['#8ee29b', '#ddfeab']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={{ borderRadius: 6, paddingVertical: 12, alignItems: 'center', marginTop: 20 }}
                    >
                        <Text style={[styles.rateText, {letterSpacing: 1.5}]}>{result}</Text>
                    </LinearGradient>
                )}
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 14,
    },
    rateContainer: {
        backgroundColor: '#34d399',
        borderRadius: 6,
        paddingVertical: 12,
        flexDirection: 'row',
        marginTop: 80,
        gap: 4,
        justifyContent: 'center'
    },
    rateText: {
        fontWeight: '600',
        fontSize: 16,
        color: '#064e3b'
    }
})