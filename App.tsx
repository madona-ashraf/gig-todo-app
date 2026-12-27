import React from 'react';
import { SafeAreaView } from 'react-native';
import { Provider } from 'react-redux';
import TodosScreen from './src/screens/TodosScreen';
import { store } from './src/store/store';

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaView style={{ flex: 1 }}>
        <TodosScreen />
      </SafeAreaView>
    </Provider>
  );
}