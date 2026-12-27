import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store/store';
import {
  fetchTodos,
  addTodo,
  toggleTodo,
  deleteTodo,
  type Todo,
} from '../store/todosSlice';

type FilterKey = 'myDay' | 'important' | 'today' | 'yesterday' | 'hello';

export default function TodosScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, error } = useSelector((state: RootState) => state.todos);
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('today');
  const [newTask, setNewTask] = useState('');
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    dispatch(fetchTodos());
  }, [dispatch]);

  const filteredTodos = useMemo(() => {
    return items.filter((t) => {
      const matchesSearch = (t.title || '')
        .toLowerCase()
        .includes(search.trim().toLowerCase());
      if (!matchesSearch) return false;
      if (activeFilter === 'important') return Boolean(starredIds[String(t.id)]);
      return true;
    });
  }, [items, search, activeFilter, starredIds]);

  const handleAdd = () => {
    const title = newTask.trim();
    if (!title) return;
    dispatch(addTodo(title));
    setNewTask('');
  };

  const handleToggle = (item: Todo) => {
    dispatch(toggleTodo(item));
  };

  const handleDelete = (id: string | number) => {
    dispatch(deleteTodo(id));
  };

  const titleMap: Record<FilterKey, string> = {
    myDay: 'My Day',
    important: 'Important',
    today: 'Today',
    yesterday: 'Yesterday',
    hello: 'Hello',
  };

  return (
    <View style={[styles.container, !isWide && styles.column]}>
      {/* Sidebar */}
      <View style={[styles.sidebar, !isWide && styles.sidebarMobile]}>
        <View style={styles.profileBox}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>M</Text>
          </View>
          <View>
            <Text style={styles.profileName}>Madona Ashraf</Text>
            <Text style={styles.profileSub}>GIG To-Do Workspace</Text>
          </View>
        </View>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search"
          placeholderTextColor="#8b909a"
          style={styles.searchInput}
        />

        {(
          [
            ['myDay', 'My Day', '☀'],
            ['important', 'Important', '☆'],
            ['today', 'Today', '☰'],
            ['yesterday', 'Yesterday', '☰'],
            ['hello', 'Hello', '☰'],
          ] as [FilterKey, string, string][]
        ).map(([key, label, icon]) => {
          const active = activeFilter === key;
          return (
            <TouchableOpacity
              key={key}
              onPress={() => setActiveFilter(key)}
              style={[styles.navItem, active && styles.navItemActive]}
            >
              <Text style={styles.navIcon}>{icon}</Text>
              <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                {label}
              </Text>
              {key === 'today' && (
                <Text style={styles.countText}>{filteredTodos.length}</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Main Content */}
      <View style={styles.main}>
        <View style={styles.headerRow}>
          <Text style={styles.pageTitle}>{titleMap[activeFilter]}</Text>
          <Text style={styles.moreDots}>•••</Text>
        </View>

        {loading && (
          <ActivityIndicator color="#7e86e8" style={{ marginVertical: 12 }} />
        )}
        {error && <Text style={styles.errorText}>{error}</Text>}

        <FlatList
          data={filteredTodos}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ gap: 10, paddingBottom: 16 }}
          renderItem={({ item }) => {
            const idStr = String(item.id);
            const isStarred = Boolean(starredIds[idStr]);
            return (
              <View style={styles.taskCard}>
                <TouchableOpacity
                  onPress={() => handleToggle(item)}
                  style={[styles.circle, item.completed && styles.circleDone]}
                />
                <Text style={[styles.taskTitle, item.completed && styles.taskDone]}>
                  {item.title}
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    setStarredIds((prev) => ({ ...prev, [idStr]: !prev[idStr] }))
                  }
                >
                  <Text style={styles.star}>{isStarred ? '★' : '☆'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                  <Text style={styles.deleteText}>✕</Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />

        {/* Add a Task */}
        <View style={styles.addBar}>
          <TouchableOpacity onPress={handleAdd}>
            <Text style={styles.plus}>+</Text>
          </TouchableOpacity>
          <TextInput
            value={newTask}
            onChangeText={setNewTask}
            onSubmitEditing={handleAdd}
            placeholder="Add a Task"
            placeholderTextColor="#8b909a"
            style={styles.addInput}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row', backgroundColor: '#111216' },
  column: { flexDirection: 'column' },
  sidebar: {
    width: 260,
    backgroundColor: '#181b22',
    padding: 16,
    borderRightWidth: 1,
    borderRightColor: '#262932',
    gap: 8,
  },
  sidebarMobile: {
    width: '100%',
    borderRightWidth: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#262932',
  },
  profileBox: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#3a3f4b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '700' },
  profileName: { color: '#f3f4f6', fontWeight: '600', fontSize: 14 },
  profileSub: { color: '#8b909a', fontSize: 11 },
  searchInput: {
    backgroundColor: '#232730',
    color: '#fff',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#323743',
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  navItemActive: { backgroundColor: '#2a2e39' },
  navIcon: { color: '#9ca3af', fontSize: 14, width: 18, textAlign: 'center' },
  navLabel: { color: '#d1d5db', fontSize: 14, flex: 1 },
  navLabelActive: { color: '#fff', fontWeight: '600' },
  countText: { color: '#9ca3af', fontSize: 12 },
  main: { flex: 1, padding: 24, justifyContent: 'space-between' },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  pageTitle: { color: '#7e86e8', fontSize: 28, fontWeight: '700' },
  moreDots: {
    color: '#9ca3af',
    backgroundColor: '#23252a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#23252a',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2f323a',
  },
  circle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#b5bac4',
  },
  circleDone: { backgroundColor: '#7e86e8', borderColor: '#7e86e8' },
  taskTitle: { color: '#f3f4f6', fontSize: 15, flex: 1 },
  taskDone: { textDecorationLine: 'line-through', color: '#8b909a' },
  star: { color: '#cbd5e1', fontSize: 18 },
  deleteText: { color: '#9ca3af', fontSize: 14, paddingHorizontal: 4 },
  addBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1d1f24',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2c2f37',
    marginTop: 12,
  },
  plus: { color: '#9ca3af', fontSize: 20 },
  addInput: { flex: 1, color: '#fff', fontSize: 15 },
  errorText: { color: '#f87171', marginBottom: 8 },
});