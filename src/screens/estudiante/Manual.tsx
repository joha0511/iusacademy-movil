// src/screens/estudiante/Manual.tsx
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Animated,
  Linking,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { palette, spacing, radius } from '../../theme/theme';
import EstudianteMenu from '../../navigation/estudiante/EstudianteMenu';

type Section = {
  key: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  accentBg?: string;
  accentBorder?: string;
};

export default function Manual() {
  const [showMenu, setShowMenu] = useState(false);

  const sections: Section[] = [
    {
      key: 'intro',
      title: 'Introducción a IUSAcademy',
      icon: (
        <MaterialCommunityIcons
          name="school-outline"
          size={18}
          color={palette.text}
        />
      ),
      accentBg: '#FFF3E9',
      accentBorder: '#F3D0C6',
      content: (
        <Text style={styles.body}>
          IUSAcademy es tu compañero de estudio para Derecho. Aquí podrás
          acceder al simulador de Unifranz, organizar tu calendario de tareas y
          exámenes, y gestionar tu perfil. Todo con una interfaz simple y
          estética en colores pasteles. 🚀
        </Text>
      ),
    },
    {
      key: 'sim',
      title: 'Uso del simulador',
      icon: (
        <MaterialCommunityIcons
          name="scale-balance"
          size={18}
          color={palette.text}
        />
      ),
      accentBg: '#FFEADF',
      accentBorder: '#F3D0C6',
      content: (
        <Text style={styles.body}>
          • Ingresa a <Text style={styles.bold}>Menú → Simulador</Text>.{'\n'}
          • Elige la materia y el tipo de simulación (oral, escrita, casos).
          {'\n'}
          • Revisa tus resultados y el porcentaje de acierto en el dashboard de
          inicio.{'\n'}
          • Vuelve a practicar y compara tu progreso.
        </Text>
      ),
    },
    {
      key: 'cal',
      title: 'Calendario y Tareas',
      icon: (
        <Ionicons name="calendar-outline" size={18} color={palette.text} />
      ),
      accentBg: '#EAF7FF',
      accentBorder: '#CDE6FF',
      content: (
        <Text style={styles.body}>
          • Ve a <Text style={styles.bold}>Menú → Calendario</Text>.{'\n'}
          • Cambia entre vista <Text style={styles.bold}>Semana</Text> y{' '}
          <Text style={styles.bold}>Mes</Text>.{'\n'}
          • Crea notas con el botón +, asigna hora y categoría (Tarea,
          Simulador, Examen, Personal).{'\n'}
          • Marca como completada tocando el estado; edita o elimina desde los
          íconos a la derecha.{'\n'}
          • Todo se guarda automáticamente en tu dispositivo.
        </Text>
      ),
    },
    {
      key: 'perfil',
      title: 'Perfil y Edición de datos',
      icon: (
        <Ionicons name="person-outline" size={18} color={palette.text} />
      ),
      accentBg: '#EEE7FF',
      accentBorder: '#D9CCFF',
      content: (
        <Text style={styles.body}>
          • Entra a <Text style={styles.bold}>Menú → Perfil</Text>.{'\n'}
          • Desde “Editar perfil” puedes cambiar nombre, usuario, género
          (Mujer/Hombre/Otro) y teléfono.{'\n'}
          • Toca la foto para actualizar tu avatar.{'\n'}
          • Guarda para aplicar los cambios.
        </Text>
      ),
    },
    {
      key: 'faq',
      title: 'Preguntas frecuentes',
      icon: (
        <Ionicons
          name="help-circle-outline"
          size={18}
          color={palette.text}
        />
      ),
      accentBg: '#FFF1E8',
      accentBorder: '#F3D0C6',
      content: (
        <Text style={styles.body}>
          • <Text style={styles.bold}>No veo mi progreso:</Text> asegúrate de
          completar una simulación.{'\n'}
          • <Text style={styles.bold}>No se guardan notas:</Text> revisa
          permisos de almacenamiento; la app guarda localmente.{'\n'}
          • <Text style={styles.bold}>¿Puedo exportar?</Text> Próximamente
          agregaremos exportación de calendario y tareas.{'\n'}
          • <Text style={styles.bold}>Soporte:</Text> contáctanos desde el Menú
          → Manual → “Ver guía completa”.
        </Text>
      ),
    },
  ];

  return (
    <>
      <View style={styles.container}>
        {/* Header (el menú verdadero lo maneja EstudianteLayout) */}
        <View style={styles.headerRow}>
          {/* placeholder izquierda para centrar el título */}
          <View style={{ width: 42 }} />

          <Text style={styles.title}>Manual</Text>

          {/* botón menú derecha */}
          <Pressable
            style={styles.menuButton}
            onPress={() => setShowMenu(true)}
          >
            <View style={styles.menuLine} />
            <View style={styles.menuLine} />
            <View style={styles.menuLine} />
          </Pressable>
        </View>

        {/* Contenido */}
        <ScrollView contentContainerStyle={{ paddingBottom: spacing(4) }}>
          {sections.map((s) => (
            <Accordion
              key={s.key}
              title={s.title}
              icon={s.icon}
              accentBg={s.accentBg}
              accentBorder={s.accentBorder}
            >
              {s.content}
            </Accordion>
          ))}

          {/* CTA: abrir guía completa (PDF o link) */}
          <Pressable
            style={styles.pdfBtn}
            onPress={() => {
              // Reemplaza con tu URL real o deep link al PDF
              Linking.openURL('https://example.com');
            }}
          >
            <Ionicons name="document-text-outline" size={18} color="#fff" />
            <Text style={styles.pdfBtnTxt}>Ver guía completa (PDF)</Text>
          </Pressable>
        </ScrollView>
      </View>

      {/* Menú lateral */}
      <EstudianteMenu visible={showMenu} onClose={() => setShowMenu(false)} />
    </>
  );
}

/* ------------------- Acordeón ------------------- */
function Accordion({
  title,
  icon,
  children,
  accentBg = '#FFF7F2',
  accentBorder = '#F3D0C6',
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  accentBg?: string;
  accentBorder?: string;
}) {
  const [open, setOpen] = useState(false);
  const rotate = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentScale = useRef(new Animated.Value(0.98)).current;

  const toggle = () => {
    const to = open ? 0 : 1;
    setOpen(!open);
    Animated.parallel([
      Animated.timing(rotate, {
        toValue: to,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: to,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.spring(contentScale, {
        toValue: to ? 1 : 0.98,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const spin = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '90deg'],
  });

  return (
    <View style={styles.card}>
      <Pressable onPress={toggle} style={styles.accHeader}>
        <View
          style={[
            styles.headerIconWrap,
            { backgroundColor: accentBg, borderColor: accentBorder },
          ]}
        >
          {icon}
        </View>
        <Text style={styles.accTitle}>{title}</Text>
        <Animated.View style={{ transform: [{ rotate: spin }] }}>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={palette.subtext}
          />
        </Animated.View>
      </Pressable>

      {open && (
        <Animated.View
          style={[
            styles.accBody,
            {
              opacity: contentOpacity,
              transform: [{ scale: contentScale }],
            },
          ]}
        >
          {children}
        </Animated.View>
      )}
    </View>
  );
}

/* ---------------------- Estilos ---------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: spacing(3),
    paddingTop: spacing(5), // 👈 igual que Calendario
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing(2),
  },
  title: { fontSize: 20, fontWeight: '800', color: palette.text },

  // botón menú
  menuButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  menuLine: {
    width: 20,
    height: 2,
    backgroundColor: palette.text,
    marginVertical: 2,
    borderRadius: 2,
  },

  /* Cards & acordeón */
  card: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    paddingVertical: spacing(1),
    paddingHorizontal: spacing(2),
    marginBottom: spacing(1.5),
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3D0C6',
  },
  accHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    paddingVertical: spacing(1.2),
  },
  headerIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  accTitle: { flex: 1, fontSize: 16, fontWeight: '800', color: palette.text },
  accBody: {
    paddingBottom: spacing(1.2),
    paddingLeft: spacing(0.5),
    paddingRight: spacing(0.5),
  },

  body: { color: palette.text, lineHeight: 20 },
  bold: { fontWeight: '800' },

  pdfBtn: {
    marginTop: spacing(2),
    backgroundColor: palette.primaryDark,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing(1),
    paddingVertical: spacing(1.6),
  },
  pdfBtnTxt: { color: '#fff', fontWeight: '800' },
});
