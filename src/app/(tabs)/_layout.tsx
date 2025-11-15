
import { Tabs } from 'expo-router'
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Home01Icon, BitcoinDown02Icon } from '@hugeicons/core-free-icons';

export default function TabsLayout() {
    return (

        <Tabs
            screenOptions={{
                tabBarShowLabel: false,
                tabBarStyle: {
                    paddingTop: 10
                },
                tabBarActiveTintColor: '#047857',
                tabBarInactiveTintColor: '#ccc',

            }}
        >
            <Tabs.Screen name='index' options={{ headerShown: false, tabBarIcon: ({ color }) => <HugeiconsIcon icon={Home01Icon} color={color} size={34} /> }} />
            <Tabs.Screen name='currency' options={{ headerShown: false, tabBarIcon: ({ color }) => <HugeiconsIcon icon={BitcoinDown02Icon} color={color} size={34} /> }} />
        </Tabs>

    )
}