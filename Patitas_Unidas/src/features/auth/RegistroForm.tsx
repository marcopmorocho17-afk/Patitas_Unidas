import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registroSchema, RegistroFormData } from './auth.schema';
import { registrarUsuario } from './auth.service';
import { router } from 'expo-router';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';

export function RegistroForm() {
  const [cargando, setCargando] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<RegistroFormData>({
    resolver: zodResolver(registroSchema),
    defaultValues: { nombre: '', email: '', password: '', rol: 'ciudadano' },
  });

  const onSubmit = async (data: RegistroFormData) => {
    try {
      setCargando(true);
      const resultado = await registrarUsuario(data);
      if (resultado.session) {
        Alert.alert('¡Bienvenido a Patitas Unidas!', 'Tu cuenta ha sido creada.');
        router.replace('/(tabs)');
      } else {
        Alert.alert(
          'Confirma tu correo',
          'Revisa tu correo electrónico para activar la cuenta antes de iniciar sesión.',
        );
        router.replace('/(auth)/login');
      }
    } catch (error: unknown) {
      Alert.alert(
        'Error al registrar',
        error instanceof Error ? error.message : 'No se pudo crear la cuenta',
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <AnimatedEntrance style={styles.container}>
      <Text style={styles.titulo}>Únete a Patitas Unidas</Text>

      <Controller
        control={control}
        name="nombre"
        render={({ field: { onChange, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Nombre completo o Fundación"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.nombre && <Text style={styles.error}>{errors.nombre.message}</Text>}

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
            placeholder="Contraseña (mín. 6 caracteres)"
            secureTextEntry
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors.password && <Text style={styles.error}>{errors.password.message}</Text>}

      <Text style={styles.label}>Selecciona tu rol en Cuenca:</Text>
      <Controller
        control={control}
        name="rol"
        render={({ field: { onChange, value } }) => (
          <View style={styles.rolesRow}>
            {(['ciudadano', 'rescatista', 'fundacion'] as const).map((rolOpcion) => (
              <TouchableOpacity
                key={rolOpcion}
                style={[styles.rolBtn, value === rolOpcion && styles.rolActivo]}
                onPress={() => onChange(rolOpcion)}
              >
                <Text style={[styles.rolTexto, value === rolOpcion && styles.rolTextoActivo]}>
                  {rolOpcion.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.boton}
        onPress={() => void handleSubmit(onSubmit)()}
        disabled={cargando}
      >
        <Text style={styles.botonTexto}>{cargando ? 'Creando cuenta...' : 'Registrarme'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.link} onPress={() => router.push('/(auth)/login')}>
        <Text style={styles.linkTexto}>¿Ya tienes cuenta? Inicia sesión aquí</Text>
      </TouchableOpacity>
    </AnimatedEntrance>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#FFF9F5' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#E65100', marginBottom: 20, textAlign: 'center' },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#DDD', borderRadius: 10, padding: 14, marginBottom: 8 },
  error: { color: '#D32F2F', fontSize: 12, marginBottom: 10 },
  label: { fontWeight: '600', marginTop: 10, marginBottom: 8, color: '#333' },
  rolesRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  rolBtn: { flex: 1, padding: 10, borderWidth: 1, borderColor: '#FF6B4A', borderRadius: 8, marginHorizontal: 3, alignItems: 'center' },
  rolActivo: { backgroundColor: '#FF6B4A' },
  rolTexto: { fontSize: 11, fontWeight: 'bold', color: '#FF6B4A' },
  rolTextoActivo: { color: '#FFF' },
  boton: { backgroundColor: '#2A9D8F', padding: 16, borderRadius: 12, alignItems: 'center' },
  botonTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  link: { marginTop: 18, alignItems: 'center' },
  linkTexto: { color: '#E65100', fontWeight: '600' },
});
