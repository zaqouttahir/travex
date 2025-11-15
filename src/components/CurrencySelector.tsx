import { View, Text, Pressable, StyleSheet, FlatList } from 'react-native'
import React, { Dispatch, SetStateAction, useState } from 'react'
import { getFlagEmoji } from '../utils'
import type { Currency } from '../app/(tabs)'


type CurrencySelectorProps = {
    label: string
    currentCurrency: string
    currencies: Currency[]
    setValue: Dispatch<SetStateAction<string>>
}

export default function CurrencySelector({ label, currencies, currentCurrency, setValue }: CurrencySelectorProps) {
    const [showList, setShowList] = useState(false)
    return (
        <View style={{ gap: 6 }}>
            <Text style={{fontWeight: 500, fontSize: 16, color:'#064e3b'}}>{label}</Text>
            <View>
                <Pressable onPress={() => setShowList(prev => !prev)}
                    style={styles.button}>
                    <Text>{getFlagEmoji(currentCurrency)}</Text>
                    <Text style={{fontWeight: '500'}}>{currentCurrency}</Text>
                </Pressable>
                {showList && (
                    <FlatList
                        style={styles.list}
                        showsVerticalScrollIndicator={false}
                        data={currencies}
                        keyExtractor={item => item.code}
                        renderItem={({ item }) => <CurrencyItem item={item} setValue={setValue} setShowList={setShowList} />}
                        contentContainerStyle={{ rowGap: 4, paddingVertical: 10 }}

                        keyboardShouldPersistTaps='handled'

                    />

                )}
            </View>
        </View>
    )
}

type CurrencyItemProps = {
    item: Currency
    setValue: Dispatch<SetStateAction<string>>
    setShowList: Dispatch<SetStateAction<boolean>>

}

function CurrencyItem({ item, setValue, setShowList }: CurrencyItemProps) {
    return <Pressable
        onPress={() => {
            setValue(item.code)
            setShowList(false)
        }}
        style={{ flexDirection: 'row', gap: 5, paddingVertical: 6 }}>
        <Text>{getFlagEmoji(item.code)}</Text>
        <Text style={{ fontWeight: '600' }}>{item.name}</Text>
    </Pressable>
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        gap: 4,
        backgroundColor: '#f9f9f9',
        paddingVertical: 10,
        paddingHorizontal: 4,
        borderRadius: 6
    },
    currencyContainer: {
        maxHeight: 200,
        overflow: 'scroll',
        padding: 4,
        backgroundColor: '#ddd'
    },
    list: {
        position: 'absolute',
        width: '80%',
        height: 350,
        zIndex: 10,
        marginTop: 10,
        borderRadius: 8,
        backgroundColor: 'white',
        padding: 4,
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 8,
    }
})