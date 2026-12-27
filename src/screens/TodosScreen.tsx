import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { addTodo, deleteTodo, editTodo, loadTodos, toggleTodo } from '../store/todosSlice';
import { Todo } from '../types/todo';

export default function TodosScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, error } = useSelector((state: RootState) => state.todos);

  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    dispatch(loadTodos());
  }, [dispatch]);

  const handleAdd = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    await dispatch(addTodo(trimmed));
    setText('');
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditingText(todo.title);
  };

  const saveEdit = async (todo: Todo) => {
    const trimmed = editingText.trim();
    if (!trimmed) return;
    await dispatch(editTodo({ ...todo, title: trimmed }));
    setEditingId(null);
    setEditingText('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>مهامي</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="أضيفي مهمة جديدة..."
          value={text}
          onChangeText={setText}
          onSubmitEditing={handleAdd}
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.btnText}>إضافة</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => dispatch(toggleTodo(item))}>
                <Text style={[styles.title, item.completed && styles.done]}>{item.title}</Text>
              </TouchableOpacity>

              {editingId === item.id ? (
                <View style={styles.editRow}>
                  <TextInput
                    style={styles.editInput}
                    value={editingText}
                    onChangeText={setEditingText}
                  />
                  <TouchableOpacity onPress={() => saveEdit(item)}>
                    <Text style={styles.saveText}>حفظ</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.actions}>
                  <TouchableOpacity onPress={() => startEdit(item)}>
                    <Text style={styles.editText}>تعديل</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => dispatch(deleteTodo(item.id))}>
                    <Text style={styles.deleteText}>حذف</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F5F7FA' },
  header: { fontSize: 24, fontWeight: '700', marginBottom: 14, color: '#111827' },
  inputRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  input: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  addBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  btnText: { color: '#FFF', fontWeight: '600' },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  title: { fontSize: 16, color: '#111827' },
  done: { textDecorationLine: 'line-through', color: '#9CA3AF' },
  actions: { flexDirection: 'row', gap: 12 },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  editInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 8,
    height: 36,
    minWidth: 100,
  },
  editText: { color: '#2563EB', fontWeight: '600' },
  saveText: { color: '#059669', fontWeight: '700' },
  deleteText: { color: '#DC2626', fontWeight: '600' },
  error: { color: '#DC2626', marginBottom: 10 },
});