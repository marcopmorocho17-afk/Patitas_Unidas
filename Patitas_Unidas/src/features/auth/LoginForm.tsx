import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from './auth.schema';
import { iniciarSesion } from './auth.service';
import { router } from 'expo-router';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';

export function LoginForm() {
  const [cargando, setCargando] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setCargando(true);
      await iniciarSesion(data);
      router.replace('/(tabs)');
    } catch {
      Alert.alert('Error al entrar', 'Correo o contraseña incorrectos');
    } finally {
      setCargando(false);
    }
  };

  return (
    <AnimatedEntrance style={styles.container}>
      <Text style={styles.titulo}>Bienvenido de vuelta</Text>

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Correo electrónico"
            keyboardType="email-address"
            autoCapitalize="none"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Contraseña"
            secureTextEntry
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.password && <Text style={styles.error}>{errors.password.message}</Text>}

      <TouchableOpacity
        style={styles.boton}
        onPress={() => void handleSubmit(onSubmit)()}
        disabled={cargando}
      >
        <Text style={styles.botonTexto}>{cargando ? 'Ingresando...' : 'Iniciar Sesión'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.link} onPress={() => router.back()}>
        <Text style={styles.linkTexto}>¿No tienes cuenta? Regístrate aquí</Text>
      </TouchableOpacity>
    </AnimatedEntrance>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#FFF9F5' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#E65100', marginBottom: 20, textAlign: 'center' },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#DDD', borderRadius: 10, padding: 14, marginBottom: 8 },
  error: { color: '#D32F2F', fontSize: 12, marginBottom: 10 },
  boton: { backgroundColor: '#FF6B4A', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  botonTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  link: { marginTop: 18, alignItems: 'center' },
  linkTexto: { color: '#2A9D8F', fontWeight: '600' },
});
