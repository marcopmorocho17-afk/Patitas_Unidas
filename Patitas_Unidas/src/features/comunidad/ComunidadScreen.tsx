import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';
import {
  actualizarDatosPersonales,
  cerrarSesion,
  type DatosPersonalesPerfil,
} from '../auth/auth.service';
import { FUNDACIONES_CUENCA } from './fundaciones.data';

type PerfilUsuario = DatosPersonalesPerfil & {
  email: string;
  rol: string;
  nombreAnterior: string;
};

const datosVacios: DatosPersonalesPerfil = {
  primerNombre: '',
  segundoNombre: '',
  primerApellido: '',
  segundoApellido: '',
  telefono: '',
};

const leerTexto = (valor: unknown) => (typeof valor === 'string' ? valor : '');

export function ComunidadScreen() {
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null);
  const [formulario, setFormulario] = useState(datosVacios);
  const [modalPerfilVisible, setModalPerfilVisible] = useState(false);
  const [cargandoPerfil, setCargandoPerfil] = useState(true);
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [errorPerfil, setErrorPerfil] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    async function cargarPerfil() {
      try {
        const {
          data: { user },
          error: errorUsuario,
        } = await supabase.auth.getUser();
        if (errorUsuario) throw errorUsuario;
        if (!user) throw new Error('No se encontró una sesión activa.');

        const { data: perfilGuardado, error: errorPerfilGuardado } =
          await supabase
          .from('perfiles')
          .select('nombre, rol')
          .eq('id', user.id)
          .maybeSingle();
        if (errorPerfilGuardado) throw errorPerfilGuardado;

        const metadatos = user.user_metadata ?? {};
        const datosPersonales: DatosPersonalesPerfil = {
          primerNombre: leerTexto(metadatos.primer_nombre),
          segundoNombre: leerTexto(metadatos.segundo_nombre),
          primerApellido: leerTexto(metadatos.primer_apellido),
          segundoApellido: leerTexto(metadatos.segundo_apellido),
          telefono: leerTexto(metadatos.telefono),
        };

        if (!activo) return;
        setPerfil({
          ...datosPersonales,
          email: user.email ?? '',
          rol: perfilGuardado?.rol ?? 'ciudadano',
          nombreAnterior: perfilGuardado?.nombre ?? '',
        });
        setFormulario(datosPersonales);
      } catch (error) {
        if (activo) {
          setErrorPerfil(
            error instanceof Error
              ? error.message
              : 'No se pudieron cargar los datos del perfil.',
          );
        }
      } finally {
        if (activo) setCargandoPerfil(false);
      }
    }

    void cargarPerfil();

    return () => {
      activo = false;
    };
  }, []);

  const nombreCompleto = perfil
    ? [
        perfil.primerNombre,
        perfil.segundoNombre,
        perfil.primerApellido,
        perfil.segundoApellido,
      ]
        .filter(Boolean)
        .join(' ') ||
      perfil.nombreAnterior ||
      'Completa tu perfil'
    : 'Cargando perfil...';

  const actualizarCampo = (
    campo: keyof DatosPersonalesPerfil,
    valor: string,
  ) => {
    setFormulario((actual) => ({ ...actual, [campo]: valor }));
  };

  const guardarPerfil = async () => {
    const datos = {
      primerNombre: formulario.primerNombre.trim(),
      segundoNombre: formulario.segundoNombre.trim(),
      primerApellido: formulario.primerApellido.trim(),
      segundoApellido: formulario.segundoApellido.trim(),
      telefono: formulario.telefono.trim(),
    };
    const digitosTelefono = datos.telefono.replace(/\D/g, '');

    if (!datos.primerNombre || !datos.primerApellido || !datos.telefono) {
      Alert.alert(
        'Completa los datos obligatorios',
        'El primer nombre, el primer apellido y el teléfono son necesarios.',
      );
      return;
    }

    if (digitosTelefono.length < 7 || digitosTelefono.length > 15) {
      Alert.alert(
        'Teléfono no válido',
        'Ingresa un número telefónico con entre 7 y 15 dígitos.',
      );
      return;
    }

    try {
      setGuardandoPerfil(true);
      const usuarioActualizado = await actualizarDatosPersonales(datos);
      setPerfil((actual) =>
        actual
          ? {
              ...actual,
              ...datos,
              email: usuarioActualizado.email ?? actual.email,
            }
          : actual,
      );
      setModalPerfilVisible(false);
      Alert.alert('Perfil actualizado', 'Tus datos se guardaron correctamente.');
    } catch (error) {
      Alert.alert(
        'No se pudieron guardar los datos',
        error instanceof Error ? error.message : 'Inténtalo de nuevo.',
      );
    } finally {
      setGuardandoPerfil(false);
    }
  };

  const manejarCerrarSesion = async () => {
    try {
      await cerrarSesion();
    } catch (error) {
      Alert.alert(
        'Error al cerrar sesión',
        error instanceof Error ? error.message : 'Inténtalo de nuevo.',
      );
    }
  };

  const enviarMensajeWhatsApp = async (telefono: string) => {
    const numero = telefono.replace(/\D/g, '');
    const mensaje = encodeURIComponent(
      'Hola, quisiera recibir información sobre sus servicios de rescate y apoyo animal.',
    );

    try {
      await Linking.openURL(`https://wa.me/${numero}?text=${mensaje}`);
    } catch (error) {
      Alert.alert(
        'No se pudo abrir WhatsApp',
        error instanceof Error ? error.message : 'Inténtalo de nuevo.',
      );
    }
  };

  return (
    <AnimatedEntrance style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      {/* Tarjeta de Perfil del Usuario */}
      <View style={styles.perfilCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={32} color="#FFF" />
        </View>
        <View style={{ flex: 1 }}>
            <Text style={styles.nombreUsuario}>{nombreCompleto}</Text>
          <View style={styles.badgeRol}>
            <Text style={styles.textoRol}>{(perfil?.rol || 'ciudadano').toUpperCase()} • CUENCA</Text>
          </View>
        </View>
      </View>

      <View style={styles.datosPerfilCard}>
        <View style={styles.datosPerfilHeader}>
          <View style={styles.datosPerfilHeading}>
            <Text style={styles.datosPerfilTitulo}>Mis datos de perfil</Text>
            <Text style={styles.datosPerfilSubtitulo}>
              Información personal de tu cuenta
            </Text>
          </View>
          <TouchableOpacity
            style={styles.editarPerfilButton}
            onPress={() => {
              if (!perfil) return;
              setFormulario({
                primerNombre: perfil.primerNombre,
                segundoNombre: perfil.segundoNombre,
                primerApellido: perfil.primerApellido,
                segundoApellido: perfil.segundoApellido,
                telefono: perfil.telefono,
              });
              setModalPerfilVisible(true);
            }}
            disabled={!perfil || cargandoPerfil}
            accessibilityRole="button"
            accessibilityLabel="Editar mis datos personales"
          >
            <Ionicons name="create-outline" size={17} color="#26756D" />
            <Text style={styles.editarPerfilText}>Editar</Text>
          </TouchableOpacity>
        </View>

        {cargandoPerfil ? (
          <ActivityIndicator color="#26756D" />
        ) : errorPerfil ? (
          <Text style={styles.errorPerfilText}>{errorPerfil}</Text>
        ) : perfil ? (
          <View style={styles.datosPerfilLista}>
            <View style={styles.datoPerfilRow}>
              <Ionicons name="person-outline" size={19} color="#C4543C" />
              <View style={styles.datoPerfilContenido}>
                <Text style={styles.datoPerfilLabel}>Nombres</Text>
                <Text style={styles.datoPerfilValue}>
                  {[perfil.primerNombre, perfil.segundoNombre]
                    .filter(Boolean)
                    .join(' ') || 'Sin registrar'}
                </Text>
              </View>
            </View>
            <View style={styles.datoPerfilRow}>
              <Ionicons name="person-outline" size={19} color="#C4543C" />
              <View style={styles.datoPerfilContenido}>
                <Text style={styles.datoPerfilLabel}>Apellidos</Text>
                <Text style={styles.datoPerfilValue}>
                  {[perfil.primerApellido, perfil.segundoApellido]
                    .filter(Boolean)
                    .join(' ') || 'Sin registrar'}
                </Text>
              </View>
            </View>
            <View style={styles.datoPerfilRow}>
              <Ionicons name="call-outline" size={19} color="#26756D" />
              <View style={styles.datoPerfilContenido}>
                <Text style={styles.datoPerfilLabel}>Teléfono</Text>
                <Text style={styles.datoPerfilValue}>
                  {perfil.telefono || 'Sin registrar'}
                </Text>
              </View>
            </View>
            <View style={styles.datoPerfilRow}>
              <Ionicons name="mail-outline" size={19} color="#26756D" />
              <View style={styles.datoPerfilContenido}>
                <Text style={styles.datoPerfilLabel}>Correo electrónico</Text>
                <Text style={styles.datoPerfilValue}>{perfil.email || 'Sin registrar'}</Text>
              </View>
            </View>
          </View>
        ) : null}

        <View style={styles.avisoPrivacidad}>
          <Ionicons name="lock-closed-outline" size={16} color="#26756D" />
          <Text style={styles.avisoPrivacidadTexto}>
            Tu teléfono y correo no se muestran a otros usuarios.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.cerrarSesionButton}
          onPress={() => void manejarCerrarSesion()}
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión"
        >
          <Ionicons name="log-out-outline" size={19} color="#B4232D" />
          <Text style={styles.cerrarSesionText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.versionBox}>
        <Ionicons name="rocket-outline" size={15} color="#E65100" />
        <Text style={styles.versionTexto}>Versión 1.0 · Primera versión</Text>
      </View>

      {/* Sección de Fundaciones Locales */}
      <Text style={styles.seccionTitulo}>Fundaciones Aliadas en Cuenca</Text>
      <Text style={styles.seccionSubtitulo}>
        Conecta directamente para donar insumos, ser hogar temporal o reportar casos.
      </Text>

      {FUNDACIONES_CUENCA.map((fund) => (
        <View key={fund.id} style={styles.cardFundacion}>
          <View style={styles.cardHeader}>
            <Ionicons name="paw" size={20} color="#FF6B4A" />
            <Text style={styles.nombreFundacion}>{fund.nombre}</Text>
          </View>
          <Text style={styles.dato}><Text style={styles.bold}>Sector:</Text> {fund.sector}</Text>
          <Text style={styles.dato}><Text style={styles.bold}>Enfoque:</Text> {fund.enfoque}</Text>
          
          <View style={styles.urgenciaBox}>
            <Text style={styles.urgenciaTexto}>🚨 Necesidad urgente: {fund.necesidadUrgente}</Text>
          </View>

          <TouchableOpacity
            style={styles.btnContactar}
            onPress={() => void enviarMensajeWhatsApp(fund.telefono)}
            accessibilityRole="button"
            accessibilityLabel={`Enviar mensaje por WhatsApp al ${fund.telefono}`}
          >
            <Ionicons name="logo-whatsapp" size={18} color="#FFF" />
            <Text style={styles.btnContactarTexto}>
              Enviar mensaje a ({fund.telefono})
            </Text>
          </TouchableOpacity>
        </View>
      ))}
      </ScrollView>

      <Modal
        visible={modalPerfilVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalPerfilVisible(false)}
      >
        <View style={styles.modalPerfilBackdrop}>
          <View style={styles.modalPerfilCard}>
            <View style={styles.modalPerfilHeader}>
              <View style={styles.modalPerfilHeading}>
                <Text style={styles.modalPerfilTitle}>Editar mis datos</Text>
                <Text style={styles.modalPerfilSubtitle}>
                  Los campos con * son obligatorios.
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setModalPerfilVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Cerrar edición"
              >
                <Ionicons name="close-circle" size={28} color="#8A7770" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalPerfilForm}
              contentContainerStyle={styles.modalPerfilFormContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.campoPerfilLabel}>Primer nombre *</Text>
              <TextInput
                style={styles.campoPerfilInput}
                value={formulario.primerNombre}
                onChangeText={(valor) => actualizarCampo('primerNombre', valor)}
                autoCapitalize="words"
                placeholder="Tu primer nombre"
              />
              <Text style={styles.campoPerfilLabel}>Segundo nombre</Text>
              <TextInput
                style={styles.campoPerfilInput}
                value={formulario.segundoNombre}
                onChangeText={(valor) => actualizarCampo('segundoNombre', valor)}
                autoCapitalize="words"
                placeholder="Tu segundo nombre"
              />
              <Text style={styles.campoPerfilLabel}>Primer apellido *</Text>
              <TextInput
                style={styles.campoPerfilInput}
                value={formulario.primerApellido}
                onChangeText={(valor) => actualizarCampo('primerApellido', valor)}
                autoCapitalize="words"
                placeholder="Tu primer apellido"
              />
              <Text style={styles.campoPerfilLabel}>Segundo apellido</Text>
              <TextInput
                style={styles.campoPerfilInput}
                value={formulario.segundoApellido}
                onChangeText={(valor) => actualizarCampo('segundoApellido', valor)}
                autoCapitalize="words"
                placeholder="Tu segundo apellido"
              />
              <Text style={styles.campoPerfilLabel}>Teléfono *</Text>
              <TextInput
                style={styles.campoPerfilInput}
                value={formulario.telefono}
                onChangeText={(valor) => actualizarCampo('telefono', valor)}
                keyboardType="phone-pad"
                placeholder="+593 99 123 4567"
              />
              <View style={styles.correoSoloLectura}>
                <Text style={styles.campoPerfilLabel}>Correo electrónico</Text>
                <Text style={styles.correoSoloLecturaText}>
                  {perfil?.email || 'Sin registrar'}
                </Text>
                <Text style={styles.correoAyuda}>
                  El correo de acceso no se modifica desde este apartado.
                </Text>
              </View>
            </ScrollView>

            <View style={styles.modalPerfilActions}>
              <TouchableOpacity
                style={styles.cancelarPerfilButton}
                onPress={() => setModalPerfilVisible(false)}
                disabled={guardandoPerfil}
              >
                <Text style={styles.cancelarPerfilText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.guardarPerfilButton,
                  guardandoPerfil && styles.guardarPerfilButtonDisabled,
                ]}
                onPress={() => void guardarPerfil()}
                disabled={guardandoPerfil}
              >
                <Text style={styles.guardarPerfilText}>
                  {guardandoPerfil ? 'Guardando...' : 'Guardar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </AnimatedEntrance>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9F5', padding: 16 },
  perfilCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    elevation: 2,
    gap: 12,
  },
  datosPerfilCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#F0E6DF',
    gap: 16,
  },
  datosPerfilHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  datosPerfilHeading: { flex: 1, gap: 3 },
  datosPerfilTitulo: { fontSize: 18, fontWeight: 'bold', color: '#342B2A' },
  datosPerfilSubtitulo: { fontSize: 12, color: '#746A66' },
  editarPerfilButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EEF6F3',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 9,
  },
  editarPerfilText: { color: '#26756D', fontWeight: '700', fontSize: 13 },
  datosPerfilLista: { gap: 14 },
  datoPerfilRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  datoPerfilContenido: { flex: 1, gap: 2 },
  datoPerfilLabel: { fontSize: 12, fontWeight: '600', color: '#746A66' },
  datoPerfilValue: { fontSize: 14, color: '#342B2A' },
  avisoPrivacidad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EEF6F3',
    padding: 10,
    borderRadius: 9,
  },
  avisoPrivacidadTexto: { flex: 1, fontSize: 12, color: '#355F58', lineHeight: 17 },
  errorPerfilText: { fontSize: 13, color: '#B4232D', lineHeight: 19 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#2A9D8F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nombreUsuario: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  badgeRol: {
    backgroundColor: '#FFE8E2',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  textoRol: { fontSize: 11, fontWeight: 'bold', color: '#E65100' },
  cerrarSesionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#FFEBEE',
  },
  cerrarSesionText: { color: '#B4232D', fontSize: 14, fontWeight: '700' },
  versionBox: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFE8E2',
    borderWidth: 1,
    borderColor: '#F5C5B7',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 18,
  },
  versionTexto: { fontSize: 12, fontWeight: '700', color: '#C44536' },
  seccionTitulo: { fontSize: 20, fontWeight: 'bold', color: '#E65100', marginBottom: 4 },
  seccionSubtitulo: { fontSize: 13, color: '#666', marginBottom: 14 },
  cardFundacion: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F0E6DF',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  nombreFundacion: { fontSize: 17, fontWeight: 'bold', color: '#222' },
  dato: { fontSize: 13, color: '#444', marginBottom: 4 },
  bold: { fontWeight: 'bold' },
  urgenciaBox: {
    backgroundColor: '#FFF3E0',
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    marginBottom: 12,
  },
  urgenciaTexto: { fontSize: 12, fontWeight: '600', color: '#E65100' },
  btnContactar: {
    flexDirection: 'row',
    backgroundColor: '#2A9D8F',
    padding: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  btnContactarTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  modalPerfilBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(35, 29, 27, 0.62)',
  },
  modalPerfilCard: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    backgroundColor: '#FFF',
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 12,
  },
  modalPerfilHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  modalPerfilHeading: { flex: 1, gap: 3 },
  modalPerfilTitle: { fontSize: 20, fontWeight: 'bold', color: '#342B2A' },
  modalPerfilSubtitle: { fontSize: 12, color: '#746A66' },
  modalPerfilForm: { flexShrink: 1 },
  modalPerfilFormContent: { paddingHorizontal: 20, paddingBottom: 12 },
  campoPerfilLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B403D',
    marginTop: 10,
    marginBottom: 5,
  },
  campoPerfilInput: {
    backgroundColor: '#FFFCFA',
    borderWidth: 1,
    borderColor: '#EAD9D2',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#342B2A',
  },
  correoSoloLectura: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#F7F3F1',
    borderRadius: 10,
  },
  correoSoloLecturaText: { fontSize: 14, color: '#342B2A' },
  correoAyuda: { fontSize: 11, color: '#746A66', marginTop: 4 },
  modalPerfilActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0E6DF',
  },
  cancelarPerfilButton: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 9,
    backgroundColor: '#F5F0ED',
  },
  cancelarPerfilText: { color: '#5D514D', fontWeight: '700', fontSize: 13 },
  guardarPerfilButton: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 9,
    backgroundColor: '#26756D',
  },
  guardarPerfilButtonDisabled: { opacity: 0.65 },
  guardarPerfilText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
});
