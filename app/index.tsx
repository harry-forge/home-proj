// app/index.tsx
import { Text, View } from 'react-native';

// This is the loading screen.
// Our app/layout.tsx will redirect away from this screen.
export default function Index() {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Loading...</Text>
        </View>
    );
}