import { StyleSheet } from 'react-native'
import { useRef } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import LottieView from 'lottie-react-native'

export default function Loader() {

    const animation = useRef<LottieView>(null);

  return (
    <SafeAreaView style={styles.LoaderContainer}>
    <LottieView
        autoPlay
        ref={animation}
        style={{
            width: 200,
            height: 200,
            backgroundColor: '#eee',
        }}
        source={require('../../assets/Loading.json')}
    />

</SafeAreaView>
  )
}

const styles = StyleSheet.create({
    LoaderContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 14,
    },
})