// Componentes visuales e imports necesarios para crear el formulario de inicio de sesión.
import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { loginSchema, LoginFormData } from './auth.schema';
import { iniciarSesion } from './auth.service';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';

export function LoginForm() {
  // Estado de carga: evita doble envío y cambia el texto del botón mientras inicia sesión.
  const [cargando, setCargando] = useState(false);

  // Configura react-hook-form: control conecta inputs, zod valida y errors contiene los mensajes.
  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Se ejecuta solo si Zod acepta los datos. Puede cambiarse para usar otro destino después del login.
  // Valida los datos y controla el bloqueo visual durante la petición de inicio de sesión.
  const onSubmit = async (data: LoginFormData) => {
    try {
      // El estado true deshabilita el botón y evita enviar el formulario varias veces.
      setCargando(true);
      await iniciarSesion(data);
      // replace abre la aplicación principal sin permitir volver a una pantalla autenticada anterior.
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

      {/* Controller registra el correo; el placeholder y keyboardType se pueden personalizar. */}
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
      {/* El mensaje proviene del esquema Zod y puede modificarse en auth.schema.ts. */}
      {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}

      {/* Controller registra la contraseña y secureTextEntry oculta los caracteres. */}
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

      {/* handleSubmit primero valida con Zod y después ejecuta onSubmit. */}
      <TouchableOpacity
        style={styles.boton}
        onPress={() => void handleSubmit(onSubmit)()}
        disabled={cargando}
      >
        <Text style={styles.botonTexto}>{cargando ? 'Ingresando...' : 'Iniciar Sesión'}</Text>
      </TouchableOpacity>

      {/* router.back vuelve a la pantalla anterior; router.push cambiaría la navegación. */}
      <TouchableOpacity style={styles.link} onPress={() => router.back()}>
        <Text style={styles.linkTexto}>¿No tienes cuenta? Regístrate aquí</Text>
      </TouchableOpacity>
    </AnimatedEntrance>
  );
}

// Estilos locales: cambiar aquí colores, espacios, bordes y tipografía del formulario.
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
