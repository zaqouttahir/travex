import { Stack } from 'expo-router';
import Toast from 'react-native-toast-message';

export default function RootLayout() {
    return (
        <>
            <Stack screenOptions={{headerShown: false}}>
                <Stack.Screen name='(tabs)' />
                <Stack.Screen name='modal' options={{presentation: 'modal', animation: 'slide_from_right'}} />
            </Stack>           
            <Toast />
        </>
    )
}