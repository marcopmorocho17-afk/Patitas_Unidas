// Importa React, el estado de carga y los componentes de interfaz usados por el formulario.
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registroSchema, RegistroFormData } from './auth.schema';
import { registrarUsuario } from './auth.service';
import { router } from 'expo-router';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';

export function RegistroForm() {
  // Indica si está creando la cuenta. Mientras sea true, se deshabilita el botón y cambia su texto.
  const [cargando, setCargando] = useState(false);

  // Controla los campos, aplica Zod y guarda los errores de validación.
  const { control, handleSubmit, formState: { errors } } = useForm<RegistroFormData>({
    resolver: zodResolver(registroSchema),
    defaultValues: { nombre: '', email: '', password: '', rol: 'ciudadano' },
  });

  // Esta función solo se ejecuta después de que Zod valida correctamente todos los campos.
  const onSubmit = async (data: RegistroFormData) => {
    try {
      // Bloquea nuevas pulsaciones mientras se comunica con Supabase.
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
      // Convierte el error desconocido en un mensaje legible; el texto final puede personalizarse.
      Alert.alert(
        'Error al registrar',
        error instanceof Error ? error.message : 'No se pudo crear la cuenta',
      );
    } finally {
      // Reactiva el botón cuando termina el proceso, tanto si hubo éxito como si falló.
      setCargando(false);
    }
  };

  return (
    <AnimatedEntrance style={styles.container}>
      <Text style={styles.titulo}>Únete a Patitas Unidas</Text>

      {/* Campo nombre: placeholder y estilo pueden cambiarse sin modificar el dato registrado. */}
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
      {/* Muestra el mensaje definido en registroSchema cuando el nombre no cumple las reglas. */}
      {errors.nombre && <Text style={styles.error}>{errors.nombre.message}</Text>}

      {/* Campo correo: el teclado muestra formato de email y evita mayúsculas automáticas. */}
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

      {/* Campo contraseña: secureTextEntry oculta cada carácter al escribir. */}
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

      {/* Las opciones deben coincidir con el enum definido en auth.schema.ts. */}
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

      {/* handleSubmit valida primero y luego llama a onSubmit si no hay errores. */}
      <TouchableOpacity
        style={styles.boton}
        onPress={() => void handleSubmit(onSubmit)()}
        disabled={cargando}
      >
        <Text style={styles.botonTexto}>{cargando ? 'Creando cuenta...' : 'Registrarme'}</Text>
      </TouchableOpacity>

      {/* Navega al inicio de sesión sin reemplazar la pantalla actual. */}
      <TouchableOpacity style={styles.link} onPress={() => router.push('/(auth)/login')}>
        <Text style={styles.linkTexto}>¿Ya tienes cuenta? Inicia sesión aquí</Text>
      </TouchableOpacity>
    </AnimatedEntrance>
  );
}

// Estilos locales. Cambiar colores, bordes, márgenes y tamaños modifica toda la presentación.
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
