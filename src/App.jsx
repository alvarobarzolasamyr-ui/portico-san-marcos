import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import PdfFlipbook from './components/PdfFlipbook';
import {
  STORAGE_KEY_CURSOS_LOCAL,
  STORAGE_KEY_CURSOS_ESTADOS,
  STORAGE_KEY_CURSOS_ELIMINADOS,
  STORAGE_KEY_LIBROS_LOCAL,
  STORAGE_KEY_LIBROS_ELIMINADOS,
  DEFAULT_CURSO_IMG,
  DEFAULT_CURSO_VIDEO_DEMO,
  DEFAULT_LIBRO_PORTADA,
  mergeCourses,
  mergeBooks,
  normalizeCourse,
  normalizeBook,
  validateCourseForm,
  validateBookForm,
  readJsonStorage,
  writeJsonStorage
} from './utils/catalogoStorage';
import {
  guardarPdfEnIndexedDB,
  obtenerPdfDeIndexedDB,
  eliminarPdfDeIndexedDB
} from './utils/pdfIndexedDb';

const API_BASE = 'https://portico-san-marcos.onrender.com/api';
const WHATSAPP_NUMERO = '51967107035';

// IDENTIFICADORES REALES VINCULADOS EN GOOGLE
const GTM_CONTAINER_ID = 'GTM-5PRNQXNP';
const GSC_VERIFICATION_TOKEN = 'Xs_oXKlnMnbX-RhJBVIwcvZeYv3GFMmr_H7jiM3eZ6s';
const GBP_DATOS_REALES = {
  nombre: 'PORTICO SANMARCOS',
  categoria: 'Centro de formación',
  direccion: 'Av. Federico Gallese N° 370, San Miguel, Lima 15086',
  horario: 'Abierto las 24 horas',
  telefono: '967 107 035',
  sitioWeb: 'https://portico-san-marcos.vercel.app/',
  estadoVerificacion: 'En proceso de verificación por Google (hasta 5 días)'
};

// PALABRAS CLAVE SEO CONFIGURADAS EN INDEX.HTML Y SITEMAP.XML
const KEYWORDS_INICIALES_SITIO = [
  { keyword: 'cursos de ingeniería mecatrónica perú', origen: 'Meta Keywords / Título Principal', busquedasSitio: 19, urlObjetivo: '/', estadoGSC: 'Indexando en Search Console' },
  { keyword: 'portico sanmarcos centro de formación san miguel', origen: 'Google Business Profile + Meta SEO', busquedasSitio: 14, urlObjetivo: '/', estadoGSC: 'Indexando en Search Console' },
  { keyword: 'curso plc siemens tia portal', origen: 'Catálogo Automatización', busquedasSitio: 12, urlObjetivo: '/?categoria=Automatizacion', estadoGSC: 'En Sitemap.xml' },
  { keyword: 'robótica y cinemática denavit hartenberg', origen: 'Catálogo Robótica', busquedasSitio: 11, urlObjetivo: '/?categoria=Robotica', estadoGSC: 'En Sitemap.xml' },
  { keyword: 'modelado cad 3d autodesk inventor fea', origen: 'Catálogo Diseño Mecánico', busquedasSitio: 10, urlObjetivo: '/?categoria=Diseno-Mecanico', estadoGSC: 'En Sitemap.xml' },
  { keyword: 'programación esp32 arduino mega', origen: 'Catálogo Sistemas Embebidos', busquedasSitio: 9, urlObjetivo: '/?categoria=Sistemas-Embebidos', estadoGSC: 'En Sitemap.xml' },
  { keyword: 'diseño pcb altium kicad lima', origen: 'Catálogo Electrónica (Sede Lima)', busquedasSitio: 8, urlObjetivo: '/?categoria=Electronica', estadoGSC: 'En Sitemap.xml' },
  { keyword: 'electroneumática fluidsim iso 1219', origen: 'Catálogo Automatización', busquedasSitio: 7, urlObjetivo: '/?categoria=Automatizacion', estadoGSC: 'En Sitemap.xml' }
];

// RUTAS DEL SITEMAP OFICIAL PARA VISUALIZACIÓN INTERACTIVA
const RUTAS_SITEMAP_OFICIAL = [
  { url: 'https://portico-san-marcos.vercel.app/', nombre: 'Catálogo Principal & Aula Virtual', prioridad: 1.0, frecuencia: 'Diaria' },
  { url: 'https://portico-san-marcos.vercel.app/?categoria=Robotica', nombre: 'Especialidad: Robótica y Cinemática', prioridad: 0.9, frecuencia: 'Semanal' },
  { url: 'https://portico-san-marcos.vercel.app/?categoria=Automatizacion', nombre: 'Especialidad: Automatización y PLCs', prioridad: 0.9, frecuencia: 'Semanal' },
  { url: 'https://portico-san-marcos.vercel.app/?categoria=Electronica', nombre: 'Especialidad: Electrónica y PCBs', prioridad: 0.8, frecuencia: 'Semanal' },
  { url: 'https://portico-san-marcos.vercel.app/?categoria=Sistemas-Embebidos', nombre: 'Especialidad: Sistemas Embebidos (ESP32)', prioridad: 0.8, frecuencia: 'Semanal' },
  { url: 'https://portico-san-marcos.vercel.app/?categoria=Diseno-Mecanico', nombre: 'Especialidad: Diseño Mecánico CAD 3D', prioridad: 0.8, frecuencia: 'Semanal' }
];

// CONTENIDO TÉCNICO PARA EL VISOR EJECUTIVO INTEGRADO (EVITA SALIR A VENTANA NEGRA)
const ARCHIVOS_TECNICOS_SEO = {
  sitemap: {
    titulo: 'Mapa del Sitio Oficial (public/sitemap.xml)',
    subtitulo: 'Estructura XML estándar bajo protocolo sitemaps.org/0.9 para indexación en Google Search Console',
    urlPura: '/sitemap.xml',
    codigo: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://portico-san-marcos.vercel.app/</loc>
    <lastmod>2026-11-03</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://portico-san-marcos.vercel.app/?categoria=Robotica</loc>
    <lastmod>2026-11-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://portico-san-marcos.vercel.app/?categoria=Automatizacion</loc>
    <lastmod>2026-11-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://portico-san-marcos.vercel.app/?categoria=Electronica</loc>
    <lastmod>2026-11-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://portico-san-marcos.vercel.app/?categoria=Sistemas-Embebidos</loc>
    <lastmod>2026-11-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://portico-san-marcos.vercel.app/?categoria=Diseno-Mecanico</loc>
    <lastmod>2026-11-03</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`
  },
  robots: {
    titulo: 'Directivas de Rastreo para Buscadores (public/robots.txt)',
    subtitulo: 'Autorización oficial para Googlebot y declaración directa de la ruta del Sitemap XML',
    urlPura: '/robots.txt',
    codigo: `User-agent: *
Allow: /

# Sitemap oficial registrado para Google Search Console
Sitemap: https://portico-san-marcos.vercel.app/sitemap.xml`
  },
  schema: {
    titulo: 'Datos Estructurados Schema.org JSON-LD (index.html)',
    subtitulo: 'Vinculación técnica entre el dominio web y la ficha de Google Business Profile en San Miguel, Lima',
    urlPura: 'https://validator.schema.org/',
    codigo: `{
  "@context": "https://schema.org",
  "@type": ["EducationalOrganization", "LocalBusiness"],
  "name": "PORTICO SANMARCOS",
  "alternateName": "Pórtico San Marcos - Centro de Formación",
  "url": "https://portico-san-marcos.vercel.app/",
  "telephone": "+51967107035",
  "priceRange": "S/ 90.00 - S/ 150.00",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Av. Federico Gallese N° 370",
    "addressLocality": "San Miguel",
    "addressRegion": "Lima",
    "postalCode": "15086",
    "addressCountry": "PE"
  },
  "openingHours": "Mo-Su 00:00-23:59"
}`
  }
};

// USUARIOS BASE DE RESPALDO (Se fusionan automáticamente con los de la BD Aiven)
const USUARIOS_BASE_SISTEMA = [
  { id: 1, usuario: 'admin', nombres: 'Administrador General', rol: 'admin', estado: 'activo' },
  { id: 2, usuario: 'cendoza', nombres: 'Carlos Mendoza', rol: 'docente', estado: 'activo' },
  { id: 3, usuario: 'agarcia', nombres: 'Ana García', rol: 'docente', estado: 'activo' },
  { id: 4, usuario: 'mangel', nombres: 'Miguel Ángel', rol: 'docente', estado: 'activo' },
  { id: 5, usuario: 'rfernandez', nombres: 'Rosa Fernández', rol: 'docente', estado: 'activo' },
  { id: 6, usuario: 'jsalazar', nombres: 'Jorge Salazar', rol: 'docente', estado: 'activo' },
  { id: 7, usuario: 'lalvarez', nombres: 'Luis Alvarez', rol: 'alumno', estado: 'activo' },
  { id: 8, usuario: 'mtorres', nombres: 'Maria Torres', rol: 'alumno', estado: 'activo' },
  { id: 9, usuario: 'kquispe', nombres: 'Kevin Quispe', rol: 'alumno', estado: 'activo' },
  { id: 10, usuario: 'sramirez', nombres: 'Sofia Ramirez', rol: 'alumno', estado: 'activo' },
  { id: 11, usuario: 'dflores', nombres: 'Diego Flores', rol: 'alumno', estado: 'activo' }
];

// =========================================================================
// CATÁLOGO MAESTRO UNIFICADO (CONTENIDO ACADÉMICO DE ALTO NIVEL)
// =========================================================================
const CATALOGO_INICIAL = [
  {
    id: 1,
    titulo: 'Robótica Industrial y Cinemática Aplicada',
    categoria: 'Robótica',
    descripcion: 'Especialización intensiva en modelado espacial, matrices de transformación homogénea y cinemática diferencial para el diseño y control de manipuladores robóticos industriales.',
    precio: 120.00,
    duracion: '5 Semanas (20 Horas)',
    imagen_url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&q=80',
    video_demo_url: 'https://www.youtube.com/embed/fc_cA62Z1kQ',
    temario: [
      'Módulo 1: Morfología robótica, grados de libertad (DOF) y selección de actuadores.',
      'Módulo 2: Álgebra matricial y transformaciones espaciales 3D (Traslación y Rotación).',
      'Módulo 3: Cinemática Directa aplicando algoritmos y parámetros Denavit-Hartenberg (D-H).',
      'Módulo 4: Cinemática Inversa (métodos algebraicos/geométricos) y cálculo del Jacobiano.',
      'Módulo 5: Planificación de trayectorias articulares y cartesianas e introducción a ROS.'
    ],
    tipo: 'Virtual',
    horario: 'Martes y Jueves - 7:00 PM',
    instructor: 'Ing. Fabrizio Barzola',
    enlaceSede: 'https://zoom.us/j/9876543210',
    videoUrl: 'https://vjs.zencdn.net/v/oceans.mp4',
    estado: 'activo'
  },
  {
    id: 2,
    titulo: 'Diseño Electrónico Avanzado e Instrumentación',
    categoria: 'Electrónica',
    descripcion: 'Análisis de estado sólido y diseño integral de circuitos analógicos y digitales, abarcando desde la instrumentación de sensores hasta la electrónica de potencia para motores.',
    precio: 95.00,
    duracion: '4 Semanas (16 Horas)',
    imagen_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80',
    video_demo_url: 'https://www.youtube.com/embed/r9GC50r2Ge8',
    temario: [
      'Módulo 1: Teoremas de redes (Thevenin/Norton) y análisis transitorio en corriente alterna.',
      'Módulo 2: Semiconductores: Diodos de propósito específico, BJT y MOSFET en conmutación.',
      'Módulo 3: Amplificadores Operacionales, instrumentación de precisión y filtros activos.',
      'Módulo 4: Electrónica de potencia: Tiristores, Triacs, Optoaisladores y drivers Puente H.',
      'Módulo 5: Diseño y dimensionamiento de fuentes conmutadas (SMPS) y reguladores lineales.'
    ],
    tipo: 'Presencial',
    horario: 'Viernes - 7:00 PM',
    instructor: 'Ing. Carlos Mendoza',
    enlaceSede: 'Sede San Miguel - Av. Federico Gallese N° 370 (Lab Electrónica)',
    ubicacionImg: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
    estado: 'activo'
  },
  {
    id: 3,
    titulo: 'Arquitectura de Sistemas Embebidos y RTOS',
    categoria: 'Sistemas Embebidos',
    descripcion: 'Desarrollo y programación de firmware de alto rendimiento sobre plataformas microcontroladas (ARM y Tensilica), dominando protocolos de red, conversores e interrupciones.',
    precio: 110.00,
    duracion: '5 Semanas (20 Horas)',
    imagen_url: 'https://images.unsplash.com/photo-1553406830-ef2513450d76?w=600&q=80',
    video_demo_url: 'https://www.youtube.com/embed/fJWR7dBuc18',
    temario: [
      'Módulo 1: Arquitectura interna de MCU, jerarquía de memoria (Flash/RAM) y mapas de registros.',
      'Módulo 2: Manejo de Entradas/Salidas (GPIO), rebotes por hardware/software y Pull-Up/Down.',
      'Módulo 3: Interrupciones externas (ISR), Timers de precisión, PWM y conversores ADC/DAC.',
      'Módulo 4: Implementación de protocolos seriales síncronos y asíncronos (UART, I2C, SPI).',
      'Módulo 5: Introducción a Sistemas Operativos en Tiempo Real (FreeRTOS) y conectividad IoT.'
    ],
    tipo: 'Virtual',
    horario: 'Sábados - 3:00 PM',
    instructor: 'Ing. Fabrizio Barzola',
    enlaceSede: 'https://zoom.us/j/1234567890',
    videoUrl: 'https://vjs.zencdn.net/v/oceans.mp4',
    estado: 'activo'
  },
  {
    id: 4,
    titulo: 'Ingeniería de Software para Mecatrónica (C++ y Python)',
    categoria: 'Programación',
    descripcion: 'Estructuración de algoritmos de control de hardware en C++ orientado a objetos y procesamiento matemático avanzado de señales mediante librerías científicas en Python.',
    precio: 100.00,
    duracion: '5 Semanas (20 Horas)',
    imagen_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80',
    video_demo_url: 'https://www.youtube.com/embed/ZzaPdXTrSb8',
    temario: [
      'Módulo 1: Lógica computacional, diagramas de flujo y eficiencia de algoritmos (Big O).',
      'Módulo 2: Fundamentos de C++: Manejo dinámico de memoria, punteros y estructuras de datos.',
      'Módulo 3: Programación Orientada a Objetos (POO) en C++ para creación de librerías de sensores.',
      'Módulo 4: Python Scripting: Sintaxis automatizada, control de hilos e interfaces gráficas (GUI).',
      'Módulo 5: Computación científica en Python: Manejo tensorial con NumPy y gráficas con Matplotlib.'
    ],
    tipo: 'Virtual',
    horario: 'Lunes y Miércoles - 8:00 PM',
    instructor: 'Dra. María Fernández',
    enlaceSede: 'https://meet.google.com/abc-defg-hij',
    videoUrl: 'https://vjs.zencdn.net/v/oceans.mp4',
    estado: 'activo'
  },
  {
    id: 5,
    titulo: 'Controladores Lógicos Programables (PLC) y SCADA',
    categoria: 'Automatización',
    descripcion: 'Programación avanzada de autómatas industriales bajo el estándar internacional IEC 61131-3, integrando plataformas Siemens TIA Portal, Allen-Bradley y redes HMI/SCADA.',
    precio: 150.00,
    duracion: '6 Semanas (24 Horas)',
    imagen_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&q=80',
    video_demo_url: 'https://www.youtube.com/embed/PbAGl_mv5XI',
    temario: [
      'Módulo 1: Arquitectura de hardware industrial PLC (Módulos I/O, fuentes y CPUs Siemens S7).',
      'Módulo 2: Lógica de contactos (Ladder/KOP), enclavamientos, temporizadores y contadores.',
      'Módulo 3: Procesamiento analógico (FBD), escalamiento de sensores y control PID industrial.',
      'Módulo 4: Programación en Texto Estructurado (ST/SCL) para algoritmos matemáticos complejos.',
      'Módulo 5: Sistemas SCADA, diseño de interfaces HMI y comunicación por PROFINET / Modbus TCP.'
    ],
    tipo: 'Virtual',
    horario: 'Martes y Jueves - 8:00 PM',
    instructor: 'Ing. Carlos Mendoza',
    enlaceSede: 'https://zoom.us/j/9876543210',
    videoUrl: 'https://vjs.zencdn.net/v/oceans.mp4',
    estado: 'activo'
  },
  {
    id: 6,
    titulo: 'Machine Learning y Visión Artificial Industrial',
    categoria: 'Inteligencia Artificial',
    descripcion: 'Implementación de redes neuronales y procesamiento digital de imágenes aplicados al control de calidad automatizado y al guiado de robots utilizando Python y OpenCV.',
    precio: 140.00,
    duracion: '5 Semanas (20 Horas)',
    imagen_url: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?w=600&q=80',
    video_demo_url: 'https://www.youtube.com/embed/oXlwWbU8l2o',
    temario: [
      'Módulo 1: Fundamentos de Visión Computacional, operaciones morfológicas y espacios de color.',
      'Módulo 2: Filtros de convolución, umbralización adaptativa y detección de bordes (Canny).',
      'Módulo 3: Segmentación geométrica y extracción de contornos para clasificación de piezas.',
      'Módulo 4: Seguimiento de objetos en tiempo real (Object Tracking) y calibración de cámaras.',
      'Módulo 5: Introducción al Deep Learning (CNNs) para inspección de defectos industriales.'
    ],
    tipo: 'Virtual',
    horario: 'Viernes - 6:00 PM',
    instructor: 'Dra. María Fernández',
    enlaceSede: 'https://zoom.us/j/5556667770',
    videoUrl: 'https://vjs.zencdn.net/v/oceans.mp4',
    estado: 'activo'
  },
  {
    id: 7,
    titulo: 'Ingeniería de Hardware y Manufactura PCB',
    categoria: 'Electrónica',
    descripcion: 'Diseño integral de Printed Circuit Boards (PCBs): desde la captura esquemática profesional hasta el ruteo multicapa, gestión de integridad de señal y generación DFM.',
    precio: 115.00,
    duracion: '4 Semanas (16 Horas)',
    imagen_url: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=600&q=80',
    video_demo_url: 'https://www.youtube.com/embed/35YuILUlfGs',
    temario: [
      'Módulo 1: Diseño jerárquico de esquemáticos, gestión de librerías y selección de footprints.',
      'Módulo 2: Reglas de Diseño (DRC): Cálculo de ancho de pistas, vías y gestión térmica.',
      'Módulo 3: Ruteo avanzado multicapa, planos de tierra (GND/VCC) y técnicas de ruteo diferencial.',
      'Módulo 4: Compatibilidad Electromagnética (EMC), shielding y aislamiento galvánico de potencia.',
      'Módulo 5: Design For Manufacturing (DFM): Exportación de archivos Gerber, NC Drill y BOM.'
    ],
    tipo: 'Presencial',
    horario: 'Miércoles - 4:00 PM',
    instructor: 'Ing. Carlos Mendoza',
    enlaceSede: 'Sede San Miguel - Av. Federico Gallese N° 370 (Lab Electrónica)',
    ubicacionImg: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=800',
    estado: 'activo'
  },
  {
    id: 8,
    titulo: 'Control de Potencia Fluida: Neumática e Hidráulica',
    categoria: 'Automatización',
    descripcion: 'Dimensionamiento y diseño de automatismos electroneumáticos y circuitos de fluidos de potencia para aplicaciones industriales, rigurosamente bajo normativas ISO 1219.',
    precio: 105.00,
    duracion: '4 Semanas (16 Horas)',
    imagen_url: 'https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?w=600&q=80',
    video_demo_url: 'https://www.youtube.com/embed/2f_ca121kFQ',
    temario: [
      'Módulo 1: Dinámica de fluidos, compresión, secado y unidades de mantenimiento (FRL).',
      'Módulo 2: Simbología normalizada (ISO 1219), válvulas direccionales y actuadores lineales/rotativos.',
      'Módulo 3: Diseño lógico de circuitos secuenciales (Método de Cascada y Paso a Paso).',
      'Módulo 4: Integración Electroneumática: Relés, solenoides, sensores magnéticos y presostatos.',
      'Módulo 5: Dimensionamiento de electrobombas, válvulas proporcionales y tecnología de vacío.'
    ],
    tipo: 'Presencial',
    horario: 'Martes - 4:00 PM',
    instructor: 'Ing. Luis Alvarado',
    enlaceSede: 'Sede San Miguel - Av. Federico Gallese N° 370 (Lab Neumática)',
    ubicacionImg: 'https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?w=800&q=80',
    estado: 'activo'
  },
  {
    id: 9,
    titulo: 'Manufactura Aditiva y Polímeros de Ingeniería',
    categoria: 'Manufactura',
    descripcion: 'Optimización topológica y parametrización avanzada de polímeros de grado técnico para la creación de prototipos mecánicos funcionales, ensamblajes de precisión y herramentales.',
    precio: 90.00,
    duracion: '4 Semanas (16 Horas)',
    imagen_url: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600&q=80',
    video_demo_url: 'https://www.youtube.com/embed/Vx0Z6LplaMU',
    temario: [
      'Módulo 1: Cinemática de impresión FDM/SLA y componentes de extrusión (Hotend, extrusores).',
      'Módulo 2: Propiedades termomecánicas de filamentos técnicos (PETG, ABS, ASA, TPU, Fibra de Carbono).',
      'Módulo 3: Técnicas avanzadas de Slicing (Perímetros, infill adaptativo y soportes hidrosolubles).',
      'Módulo 4: Diseño enfocado a la manufactura aditiva (DfAM): Voladizos, puentes y tolerancias de ensamble.',
      'Módulo 5: Diagnóstico y resolución de defectos mecánicos (Warping, Ghosting, Extrusión inconsistente).'
    ],
    tipo: 'Presencial',
    horario: 'Jueves - 5:00 PM',
    instructor: 'Ing. Fabrizio Barzola',
    enlaceSede: 'Sede San Miguel - Av. Federico Gallese N° 370 (Taller Mecánico)',
    ubicacionImg: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&q=80',
    estado: 'activo'
  },
  {
    id: 10,
    titulo: 'Diseño Mecánico Computacional y Análisis FEA',
    categoria: 'Diseño Mecánico',
    descripcion: 'Ingeniería de diseño asistido por computadora (CAD 3D), modelado paramétrico complejo y validación de resistencia mecánica de materiales mediante Análisis de Elementos Finitos.',
    precio: 135.00,
    duracion: '5 Semanas (20 Horas)',
    imagen_url: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=600&q=80',
    video_demo_url: 'https://www.youtube.com/embed/ddU98eb21wY',
    temario: [
      'Módulo 1: Metrología y estándares de dibujo industrial (Tolerancias Geométricas GD&T).',
      'Módulo 2: Modelado paramétrico avanzado: Operaciones booleanas, superficies y chapa metálica.',
      'Módulo 3: Diseño y simulación cinemática de mecanismos y transmisiones de potencia (Engranajes).',
      'Módulo 4: Análisis de Elementos Finitos (FEA): Esfuerzo de Von Mises, fatiga y factor de seguridad.',
      'Módulo 5: Generación de planimetría automatizada, listas de materiales (BOM) y despieces renderizados.'
    ],
    tipo: 'Virtual',
    horario: 'Lunes - 7:00 PM',
    instructor: 'Ing. Luis Alvarado',
    enlaceSede: 'https://zoom.us/j/1234567890',
    videoUrl: 'https://vjs.zencdn.net/v/oceans.mp4',
    estado: 'activo'
  }
];

const EJEMPLOS_LIBROS_SILABO_BASE = [
  {
    id: 5,
    titulo: 'Fundamentos de Robótica y Automatización',
    modulo: 'Sistemas de Control y PLC',
    autor: 'Ing. Fabrizio Barzola',
    categoria: 'mecatronica',
    descripcion: 'Libro base del sílabo para el modelado cinemático Denavit-Hartenberg, diseño de sistemas neumáticos, control de actuadores y programación lógica.',
    portada: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=600&auto=format&fit=crop',
    archivoPdf: '/manual_plc.pdf',
    pdfUrl: '/manual_plc.pdf'
  },
  {
    id: 6,
    titulo: 'Diseño Mecatrónico en CAD y Análisis FEA',
    modulo: 'Modelado 3D y Ensamblajes',
    autor: 'Ing. Luis Alvarado',
    categoria: 'ingenieria',
    descripcion: 'Guía técnica alineada al sílabo de diseño de transmisiones, cajas reductoras, tolerancias geométricas (GD&T) y cálculo de esfuerzos de Von Mises.',
    portada: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?q=80&w=600&auto=format&fit=crop',
    archivoPdf: '/neumatica_iso1219.pdf',
    pdfUrl: '/neumatica_iso1219.pdf'
  },
  {
    id: 7,
    titulo: 'Programación Aplicada a la Ingeniería',
    modulo: 'Python y C++ Orientado a Objetos',
    autor: 'Dra. María Fernández',
    categoria: 'programacion',
    descripcion: 'Texto del sílabo para procesamiento de señales, vectorización de datos con NumPy y algoritmos de control en C++ para microcontroladores.',
    portada: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=600&auto=format&fit=crop',
    archivoPdf: '/node_microservicios.pdf',
    pdfUrl: '/node_microservicios.pdf'
  }
];

const LIBROS_BASE_SISTEMA = [
  { id: 1, titulo: 'Manual de Automatización e Industria 4.0 con TIA Portal', autor: 'Ing. Carlos Mendoza', categoria: 'ingenieria', portada: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=600&auto=format&fit=crop', pdfUrl: '/manual_plc.pdf' },
  { id: 2, titulo: 'Arquitectura Limpia y Microservicios con Node.js', autor: 'Dr. Roberto Gómez', categoria: 'programacion', portada: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=600&auto=format&fit=crop', pdfUrl: '/node_microservicios.pdf' },
  { id: 3, titulo: 'Guía Práctica de Robótica e IoT con ESP32', autor: 'Ing. Fabrizio Barzola', categoria: 'mecatronica', portada: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=600&auto=format&fit=crop', pdfUrl: '/guia_esp32.pdf' },
  { id: 4, titulo: 'Fundamentos de Neumática e Hidráulica ISO 1219', autor: 'Ing. Luis Alvarado', categoria: 'mecatronica', portada: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?q=80&w=600&auto=format&fit=crop', pdfUrl: '/neumatica_iso1219.pdf' },
  ...EJEMPLOS_LIBROS_SILABO_BASE
];

export default function App() {
  // ESTADOS DE SESIÓN Y CATÁLOGO
  const [sesionIniciada, setSesionIniciada] = useState(() => localStorage.getItem('sesionIniciada') === 'true');
  const [usuarioLogueado, setUsuarioLogueado] = useState(() => localStorage.getItem('usuarioLogueado') || '');
  const [usernameActual, setUsernameActual] = useState(() => localStorage.getItem('usernameActual') || '');
  const [rolUsuario, setRolUsuario] = useState(() => localStorage.getItem('rolUsuario') || '');
  const [sesionToken, setSesionToken] = useState(() => localStorage.getItem('sesionToken') || '');
  const [dispositivoActual, setDispositivoActual] = useState(() => localStorage.getItem('dispositivoActual') || 'Navegador Autorizado');
  const [cursosCatalogo, setCursosCatalogo] = useState(() =>
    mergeCourses({
      baseCourses: CATALOGO_INICIAL,
      localCourses: readJsonStorage(STORAGE_KEY_CURSOS_LOCAL, []),
      statusOverrides: readJsonStorage(STORAGE_KEY_CURSOS_ESTADOS, {}),
      deletedIds: readJsonStorage(STORAGE_KEY_CURSOS_ELIMINADOS, [])
    })
  );
  const [librosBiblioteca, setLibrosBiblioteca] = useState(() =>
    mergeBooks({
      baseBooks: LIBROS_BASE_SISTEMA,
      localBooks: readJsonStorage(STORAGE_KEY_LIBROS_LOCAL, []),
      deletedIds: readJsonStorage(STORAGE_KEY_LIBROS_ELIMINADOS, [])
    })
  );

  // ESTADOS DE LA TIENDA Y CARRITO
  const [catTiendaActiva, setCatTiendaActiva] = useState('Todos');
  const [busquedaTienda, setBusquedaTienda] = useState('');
  const [cursoDemoModal, setCursoDemoModal] = useState(null);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [mostrarModalLogin, setMostrarModalLogin] = useState(false);
  const [nombreInteresado, setNombreInteresado] = useState('');
  const [procesandoOrdenServidor, setProcesandoOrdenServidor] = useState(false);
  const [carrito, setCarrito] = useState(() => {
    const guardado = localStorage.getItem('carrito_portico');
    return guardado ? JSON.parse(guardado) : [];
  });

  // ESTADOS INTERACTIVOS DEL DASHBOARD SEO, GTM Y VISOR DE ARCHIVOS TÉCNICOS
  const [vistaSeoActiva, setVistaSeoActiva] = useState('todo'); // 'todo' | 'gtm' | 'keywords' | 'local'
  const [filtroEventoGTM, setFiltroEventoGTM] = useState('todos');
  const [keywordSimuladaInput, setKeywordSimuladaInput] = useState('');
  const [modalArchivoTecnico, setModalArchivoTecnico] = useState(null); // null | 'sitemap' | 'robots' | 'schema'
  const [copiadoExito, setCopiadoExito] = useState(false);

  // SISTEMA DE AVISOS FLOTANTES (REEMPLAZA window.alert) Y CONFIRMACIÓN DE PAGO SIN prompt()
  const [toastAviso, setToastAviso] = useState(null);
  const toastTimerRef = useRef(null);
  const [ordenPendienteConfirmar, setOrdenPendienteConfirmar] = useState(null);
  const [alumnoOrdenInput, setAlumnoOrdenInput] = useState('');

  const mostrarAviso = (texto, tipo = 'info') => {
    setToastAviso({ texto, tipo });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastAviso(null), 5000);
  };

  const abrirEnlaceExternoSeguro = (url) => {
    if (!url || !/^https?:\/\//i.test(String(url).trim())) {
      mostrarAviso('Este curso todavía no tiene un enlace externo de sala configurado.', 'error');
      return;
    }
    const link = document.createElement('a');
    link.href = String(url).trim();
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [verificacionDOMActiva, setVerificacionDOMActiva] = useState({
    metaGSC: GSC_VERIFICATION_TOKEN,
    gtmActivo: true,
    schemaActivo: true
  });

  const [keywordsRegistradas, setKeywordsRegistradas] = useState(() => {
    const guardadas = localStorage.getItem('gsc_keywords_reales_psm');
    return guardadas ? JSON.parse(guardadas) : KEYWORDS_INICIALES_SITIO;
  });

  const [eventosGA4, setEventosGA4] = useState(() => {
    const guardados = localStorage.getItem('ga4_eventos_portico');
    return guardados ? JSON.parse(guardados) : [
      { id: 1, evento: 'gtm.js', detalle: `Contenedor ${GTM_CONTAINER_ID} activo en window.dataLayer`, fecha: new Date().toLocaleTimeString() }
    ];
  });

  // VERIFICACIÓN AUTOMÁTICA DE LAS ETIQUETAS REALES EN EL DOM (INDEX.HTML)
  useEffect(() => {
    try {
      const metaTag = document.querySelector('meta[name="google-site-verification"]');
      const contenidoMeta = metaTag ? metaTag.getAttribute('content') : GSC_VERIFICATION_TOKEN;
      const tieneDataLayer = Array.isArray(window.dataLayer);
      const tieneSchema = !!document.querySelector('script[type="application/ld+json"]');
      setVerificacionDOMActiva({
        metaGSC: contenidoMeta || GSC_VERIFICATION_TOKEN,
        gtmActivo: tieneDataLayer,
        schemaActivo: tieneSchema
      });
    } catch (e) {}
  }, []);

  // FUNCIÓN CENTRAL QUE ENVÍA EVENTOS REALES A GOOGLE TAG MANAGER (GTM-5PRNQXNP) Y ANALYTICS
  const registrarEventoGA4 = (nombreEvento, parametros = {}) => {
    try {
      if (typeof window !== 'undefined') {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: nombreEvento,
          gtm_container: GTM_CONTAINER_ID,
          Page_URL: window.location.href,
          Page_Path: window.location.pathname,
          Page_Hostname: window.location.hostname,
          ...parametros
        });
        if (typeof window.gtag === 'function') {
          window.gtag('event', nombreEvento, {
            ...parametros,
            send_to: GTM_CONTAINER_ID
          });
        }
      }
      const nuevoRegistro = {
        id: Date.now() + Math.random(),
        evento: nombreEvento,
        detalle: parametros.item_name || parametros.search_term || parametros.categoria || parametros.metodo || 'Evento enviado a dataLayer GTM',
        usuario: usernameActual || 'visitante_web',
        fecha: new Date().toLocaleTimeString()
      };
      setEventosGA4(prev => {
        const actualizados = [nuevoRegistro, ...prev.slice(0, 29)];
        localStorage.setItem('ga4_eventos_portico', JSON.stringify(actualizados));
        return actualizados;
      });
    } catch (e) {}
  };

  // FUNCIÓN QUE REGISTRA EN VIVO LAS PALABRAS CLAVE BUSCADAS POR LOS USUARIOS
  const registrarPalabraClaveBuscada = (termino) => {
    const limpio = (termino || '').trim().toLowerCase();
    if (limpio.length < 3) return;
    setKeywordsRegistradas(prev => {
      const existeIdx = prev.findIndex(k => k.keyword.toLowerCase().includes(limpio) || limpio.includes(k.keyword.toLowerCase()));
      let nuevaLista;
      if (existeIdx !== -1) {
        nuevaLista = prev.map((k, idx) => idx === existeIdx ? { ...k, busquedasSitio: (k.busquedasSitio || 0) + 1 } : k);
      } else {
        const nuevaKw = {
          keyword: limpio,
          origen: 'Búsqueda en Vivo (dataLayer)',
          busquedasSitio: 1,
          urlObjetivo: `/?search=${encodeURIComponent(limpio)}`,
          estadoGSC: 'Capturada en Sitio'
        };
        nuevaLista = [nuevaKw, ...prev.slice(0, 11)];
      }
      localStorage.setItem('gsc_keywords_reales_psm', JSON.stringify(nuevaLista));
      return nuevaLista;
    });
  };

  const handleProbarKeywordEnVivo = (e) => {
    e.preventDefault();
    if (!keywordSimuladaInput.trim()) return;
    registrarEventoGA4('search', { search_term: keywordSimuladaInput.trim() });
    registrarPalabraClaveBuscada(keywordSimuladaInput.trim());
    setKeywordSimuladaInput('');
  };

  const alternarModoContadoresKeywords = (modoCero) => {
    if (modoCero) {
      const enCero = KEYWORDS_INICIALES_SITIO.map(k => ({ ...k, busquedasSitio: 0 }));
      setKeywordsRegistradas(enCero);
      localStorage.setItem('gsc_keywords_reales_psm', JSON.stringify(enCero));
    } else {
      setKeywordsRegistradas(KEYWORDS_INICIALES_SITIO);
      localStorage.setItem('gsc_keywords_reales_psm', JSON.stringify(KEYWORDS_INICIALES_SITIO));
    }
  };

  // ESTADOS DE SEGURIDAD Y LEY 29733
  const [aceptaDatosLogin, setAceptaDatosLogin] = useState(false);
  const [aceptaDatosCarrito, setAceptaDatosCarrito] = useState(false);
  const [modalPrivacidadAbierto, setModalPrivacidadAbierto] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [intentosFallidos, setIntentosFallidos] = useState(0);
  const [tiempoBloqueo, setTiempoBloqueo] = useState(0);

  // ESTADOS DE LOS 7 CONTROLES DE SEGURIDAD EN SERVIDOR
  const [infoTokenPdf, setInfoTokenPdf] = useState(null);
  const [ordenesServidor, setOrdenesServidor] = useState([]);
  const [modalEvaluacionCurso, setModalEvaluacionCurso] = useState(null);
  const [preguntasExamen, setPreguntasExamen] = useState([]);
  const [respuestasExamen, setRespuestasExamen] = useState({});
  const [resultadoExamenServidor, setResultadoExamenServidor] = useState(null);
  const [notasServidor, setNotasServidor] = useState([]);

  const [modalSubirArchivoCurso, setModalSubirArchivoCurso] = useState(null);
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);
  const [estadoValidacionArchivo, setEstadoValidacionArchivo] = useState(null);
  const [archivosSegurosLista, setArchivosSegurosLista] = useState([]);

  // ESTADOS DE CREACIÓN DE CURSOS (ADMIN Y DOCENTES)
  const [modalNuevoCurso, setModalNuevoCurso] = useState(false);
  const [guardandoCurso, setGuardandoCurso] = useState(false);
  const [errorCursoForm, setErrorCursoForm] = useState('');
  const [notificacionCatalogo, setNotificacionCatalogo] = useState('');
  const [nuevoCursoForm, setNuevoCursoForm] = useState({
    titulo: '',
    categoria: 'Robótica',
    descripcion: '',
    precio: '120',
    duracion: '5 Semanas (20 Horas)',
    imagen_url: '',
    video_demo_url: '',
    temarioTexto: 'Módulo 1: Fundamentos\nMódulo 2: Laboratorio Práctico',
    tipo: 'Virtual',
    horario: 'Martes y Jueves - 7:00 PM',
    instructor: 'Ing. Fabrizio Barzola',
    enlaceSede: 'https://zoom.us/j/9876543210'
  });

  // ESTADOS DE CREACIÓN DE LIBROS PDF (ADMIN Y DOCENTES)
  const [modalNuevoLibro, setModalNuevoLibro] = useState(false);
  const [guardandoLibro, setGuardandoLibro] = useState(false);
  const [errorLibroForm, setErrorLibroForm] = useState('');
  const [notificacionBiblioteca, setNotificacionBiblioteca] = useState('');
  const [archivoPdfNuevoLibro, setArchivoPdfNuevoLibro] = useState(null);
  const [portadaPreviewNuevoLibro, setPortadaPreviewNuevoLibro] = useState('');
  const [nuevoLibroForm, setNuevoLibroForm] = useState({
    titulo: '',
    autor: '',
    categoria: 'mecatronica',
    modulo: 'Sistemas de Control y PLC',
    descripcion: '',
    portada: '',
    pdfUrl: ''
  });

  // ESTADOS DE MATRÍCULAS
  const [matriculas, setMatriculas] = useState([]);
  const [alumnoSeleccionadoMatricula, setAlumnoSeleccionadoMatricula] = useState('');
  const [cursoSeleccionadoMatricula, setCursoSeleccionadoMatricula] = useState(1);

  // ESTADOS DEL CHAT MODERNO EN TIEMPO REAL
  const [mensajesBD, setMensajesBD] = useState([]);
  const [contactoActivoChat, setContactoActivoChat] = useState('todos');
  const [busquedaContactoChat, setBusquedaContactoChat] = useState('');
  const [asuntoMsg, setAsuntoMsg] = useState('');
  const [contenidoMsg, setContenidoMsg] = useState('');
  const [estadoEnvioMsg, setEstadoEnvioMsg] = useState('');
  const [modoSupervisionAdmin, setModoSupervisionAdmin] = useState(true);
  const chatScrollRef = useRef(null);

  // ESTADOS DE GESTIÓN DE USUARIOS EN BD
  const [listaUsuarios, setListaUsuarios] = useState(USUARIOS_BASE_SISTEMA);
  const [modalUsuario, setModalUsuario] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [usuarioForm, setUsuarioForm] = useState({ id: null, usuario: '', password: '', nombres: '', rol: 'alumno' });
  const [mensajeUserMsg, setMensajeUserMsg] = useState('');
  const [modalResetPass, setModalResetPass] = useState(false);
  const [userToReset, setUserToReset] = useState(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');

  // =========================================================================
  // PERMISOS ESTRICTOS: ADMIN VS DOCENTE VS ALUMNO
  // =========================================================================
  const esAdmin = rolUsuario === 'admin' || usernameActual === 'admin';
  const esDocente = rolUsuario === 'docente';
  const esAlumno = rolUsuario === 'alumno';
  const puedeGestionarCursos = esAdmin || esDocente;

  // SEO Dinámico en el título de la pestaña según la vista activa
  useEffect(() => {
    if (!sesionIniciada) {
      document.title = `PORTICO SANMARCOS | Cursos de ${catTiendaActiva === 'Todos' ? 'Ingeniería Mecatrónica, Robótica y PLC' : catTiendaActiva}`;
    } else {
      document.title = `Aula Virtual PORTICO SANMARCOS | Panel de ${rolUsuario.toUpperCase()}`;
    }
  }, [sesionIniciada, catTiendaActiva, rolUsuario]);

  // Temporizador para fuerza bruta
  useEffect(() => {
    if (tiempoBloqueo <= 0) return;
    const timer = setInterval(() => {
      setTiempoBloqueo(prev => {
        if (prev <= 1) {
          setIntentosFallidos(0);
          setMensaje('');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [tiempoBloqueo]);

  useEffect(() => {
    localStorage.setItem('carrito_portico', JSON.stringify(carrito));
  }, [carrito]);

  // =========================================================================
  // FUNCIONES DE SINCRONIZACIÓN CON LA BASE DE DATOS Y SEGURIDAD
  // =========================================================================
  const cargarCatalogoDesdeBD = async () => {
    const localCourses = readJsonStorage(STORAGE_KEY_CURSOS_LOCAL, []);
    const statusOverrides = readJsonStorage(STORAGE_KEY_CURSOS_ESTADOS, {});
    const deletedIds = readJsonStorage(STORAGE_KEY_CURSOS_ELIMINADOS, []);
    try {
      const res = await fetch(`${API_BASE}/catalogo`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setCursosCatalogo(
            mergeCourses({
              baseCourses: CATALOGO_INICIAL,
              dbCourses: data,
              localCourses,
              statusOverrides,
              deletedIds
            })
          );
          return;
        }
      }
    } catch (e) {}
    setCursosCatalogo(
      mergeCourses({
        baseCourses: CATALOGO_INICIAL,
        dbCourses: [],
        localCourses,
        statusOverrides,
        deletedIds
      })
    );
  };

  const cargarLibrosDesdeBD = async () => {
    const localBooks = readJsonStorage(STORAGE_KEY_LIBROS_LOCAL, []);
    const deletedIds = readJsonStorage(STORAGE_KEY_LIBROS_ELIMINADOS, []);
    try {
      const res = await fetch(`${API_BASE}/libros`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const apiOrigin = API_BASE.replace(/\/api\/?$/, '');
          const normalizedDbBooks = data.map((b) => ({
            ...b,
            pdfUrl: typeof b.pdfUrl === 'string' && b.pdfUrl.startsWith('/api/')
              ? `${apiOrigin}${b.pdfUrl}`
              : b.pdfUrl
          }));
          setLibrosBiblioteca(
            mergeBooks({
              baseBooks: LIBROS_BASE_SISTEMA,
              dbBooks: normalizedDbBooks,
              localBooks,
              deletedIds
            })
          );
          return;
        }
      }
    } catch (e) {}
    setLibrosBiblioteca(
      mergeBooks({
        baseBooks: LIBROS_BASE_SISTEMA,
        dbBooks: [],
        localBooks,
        deletedIds
      })
    );
  };

  const cargarUsuariosDesdeBD = async () => {
    try {
      const res = await fetch(`${API_BASE}/usuarios`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const mapa = new Map();
        USUARIOS_BASE_SISTEMA.forEach(u => mapa.set(u.usuario.toLowerCase(), u));
        data.forEach(u => {
          if (u && u.usuario) {
            mapa.set(u.usuario.toLowerCase(), {
              ...mapa.get(u.usuario.toLowerCase()),
              ...u,
              estado: u.estado || 'activo'
            });
          }
        });
        setListaUsuarios(Array.from(mapa.values()));
      }
    } catch (e) {}
  };

  const cargarMatriculasDesdeBD = async () => {
    try {
      const res = await fetch(`${API_BASE}/matriculas`);
      const data = await res.json();
      if (Array.isArray(data)) setMatriculas(data);
    } catch (e) {}
  };

  const cargarMensajesDesdeBD = async (usr) => {
    const usuarioConsulta = (usr || usernameActual || '').trim();
    if (!usuarioConsulta) return;
    try {
      const res = await fetch(`${API_BASE}/mensajes/${encodeURIComponent(usuarioConsulta)}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setMensajesBD(data);
      }
    } catch (e) {}
  };

  const cargarDatosSeguridadServidor = async (usr) => {
    const usuarioConsulta = (usr || usernameActual || '').trim();
    if (!usuarioConsulta) return;
    try {
      const resNotas = await fetch(`${API_BASE}/seguridad/notas/${encodeURIComponent(usuarioConsulta)}`);
      const dataNotas = await resNotas.json();
      if (Array.isArray(dataNotas)) setNotasServidor(dataNotas);

      if (usuarioConsulta === 'admin' || rolUsuario === 'admin') {
        const resOrd = await fetch(`${API_BASE}/seguridad/ordenes`);
        const dataOrd = await resOrd.json();
        if (Array.isArray(dataOrd)) setOrdenesServidor(dataOrd);

        const resArch = await fetch(`${API_BASE}/seguridad/archivos`);
        const dataArch = await resArch.json();
        if (Array.isArray(dataArch)) setArchivosSegurosLista(dataArch);
      }
    } catch (e) {}
  };

  // PROTECCIÓN 3: VERIFICACIÓN SILENCIOSA DE SESIÓN Y DISPOSITIVO ÚNICO
  const verificarSesionUnicaEnServidor = async (usr, token) => {
    if (!usr || !token) return;
    try {
      const res = await fetch(`${API_BASE}/seguridad/verificar-sesion/${encodeURIComponent(usr)}/${encodeURIComponent(token)}`);
      const data = await res.json();
      if (data && data.valida === false) {
        mostrarAviso(`🔒 Control de Seguridad: ${data.motivo}`, 'error');
        cerrarSesion();
      }
    } catch (e) {}
  };

  useEffect(() => {
    cargarCatalogoDesdeBD();
    cargarLibrosDesdeBD();
  }, []);

  useEffect(() => {
    if (!sesionIniciada || !usernameActual) return;

    cargarUsuariosDesdeBD();
    cargarMatriculasDesdeBD();
    cargarMensajesDesdeBD(usernameActual);
    cargarDatosSeguridadServidor(usernameActual);

    const intervaloTiempoReal = setInterval(() => {
      cargarMensajesDesdeBD(usernameActual);
      cargarUsuariosDesdeBD();
      cargarMatriculasDesdeBD();
      if (sesionToken) {
        verificarSesionUnicaEnServidor(usernameActual, sesionToken);
      }
    }, 3000);

    return () => clearInterval(intervaloTiempoReal);
  }, [sesionIniciada, usernameActual, sesionToken]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [mensajesBD.length, contactoActivoChat]);

  // =========================================================================
  // PROTECCIÓN 4 Y 5 + EVENTOS GTM/GA4 EN CARRITO Y CONVERSIÓN WHATSAPP
  // =========================================================================
  const agregarAlCarrito = (curso) => {
    if (!carrito.some(item => item.id === curso.id)) {
      setCarrito([...carrito, curso]);
      registrarEventoGA4('add_to_cart', {
        item_id: curso.id,
        item_name: curso.titulo,
        value: Number(curso.precio),
        currency: 'PEN'
      });
    }
    setCarritoAbierto(true);
  };

  const quitarDelCarrito = (id) => {
    const cursoEliminado = carrito.find(item => item.id === id);
    if (cursoEliminado) {
      registrarEventoGA4('remove_from_cart', { item_name: cursoEliminado.titulo });
    }
    setCarrito(carrito.filter(item => item.id !== id));
  };

  const estaEnCarrito = (id) => carrito.some(item => item.id === id);
  const totalCarrito = carrito.reduce((acc, item) => acc + Number(item.precio), 0);

  const enviarPedidoWhatsApp = async () => {
    if (carrito.length === 0) return;
    if (!aceptaDatosCarrito) {
      mostrarAviso('Por favor, acepta la Política de Privacidad antes de continuar.', 'error');
      return;
    }

    setProcesandoOrdenServidor(true);
    const nombreLimpio = nombreInteresado.replace(/[<>]/g, '').trim();

    registrarEventoGA4('begin_checkout', {
      item_name: `Pedido WhatsApp (${carrito.length} cursos) - S/ ${totalCarrito.toFixed(2)}`,
      value: totalCarrito,
      currency: 'PEN'
    });

    try {
      const res = await fetch(`${API_BASE}/seguridad/crear-orden-compra`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          curso_ids: carrito.map(c => c.id),
          nombre_cliente: nombreLimpio || 'Estudiante',
          usuario_cliente: usernameActual || 'invitado'
        })
      });
      const data = await res.json();

      const itemsFinales = data.success && Array.isArray(data.itemsValidados) ? data.itemsValidados : carrito;
      const totalOficial = data.success && typeof data.totalServidor === 'number' ? data.totalServidor : totalCarrito;
      const codigoOrdenServidor = data.codigoOrden || 'PSM-2026';

      const saludo = nombreLimpio
        ? `¡Hola *Pórtico San Marcos*! 👋 Mi nombre es *${nombreLimpio}*.`
        : `¡Hola *Pórtico San Marcos*! 👋`;
      const listaTexto = itemsFinales
        .map((c, i) => `${i + 1}. *${c.titulo}* - S/ ${Number(c.precio).toFixed(2)}`)
        .join('\n');
      const textoFinal = `${saludo}\n📋 *Orden de Matrícula:* ${codigoOrdenServidor}\nDeseo adquirir los siguientes cursos de Ingeniería Mecatrónica:\n\n${listaTexto}\n\n💰 *Total a pagar: S/ ${Number(totalOficial).toFixed(2)}*\n\n*(He leído y acepto la política de datos)*\n¿Me podrían brindar los medios de pago para habilitar mi acceso?`;

      setProcesandoOrdenServidor(false);
      abrirEnlaceExternoSeguro(`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(textoFinal)}`);
      mostrarAviso('Redirigiendo a WhatsApp con el resumen de tu matrícula.', 'exito');
    } catch {
      setProcesandoOrdenServidor(false);
      const saludo = nombreLimpio
        ? `¡Hola *Pórtico San Marcos*! 👋 Mi nombre es *${nombreLimpio}*.`
        : `¡Hola *Pórtico San Marcos*! 👋`;
      const listaTexto = carrito
        .map((c, i) => `${i + 1}. *${c.titulo}* - S/ ${Number(c.precio).toFixed(2)}`)
        .join('\n');
      const textoFinal = `${saludo}\nDeseo adquirir los siguientes cursos de Ingeniería Mecatrónica:\n\n${listaTexto}\n\n💰 *Total a pagar: S/ ${totalCarrito.toFixed(2)}*`;
      abrirEnlaceExternoSeguro(`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(textoFinal)}`);
      mostrarAviso('Redirigiendo a WhatsApp con el resumen de tu matrícula.', 'exito');
    }
  };

  // =========================================================================
  // PROTECCIÓN 1: VALIDACIÓN DE MATRÍCULA EN SERVIDOR ANTES DE ABRIR ENLACES PRIVADOS
  // =========================================================================
  const solicitarAccesoCursoPrivado = async (curso, modoAccion) => {
    registrarEventoGA4('select_content', {
      item_name: `Acceso a ${modoAccion.toUpperCase()}: ${curso.titulo}`
    });
    try {
      const res = await fetch(`${API_BASE}/seguridad/acceso-curso`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario: usernameActual,
          rol: rolUsuario,
          curso_id: curso.id
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        if (esAdmin || esDocente) {
          if (modoAccion === 'grabacion') setVideoActivo(curso);
          else if (modoAccion === 'zoom') abrirEnlaceExternoSeguro(curso.enlaceSede || 'https://zoom.us');
          else if (modoAccion === 'sede') setLaboratorioSeleccionado(curso);
          return;
        }
        mostrarAviso(data.message || '🔒 Acceso restringido: Debes estar matriculado en este curso para acceder a las sesiones y grabaciones.', 'error');
        return;
      }

      if (modoAccion === 'grabacion') {
        setVideoActivo({
          ...curso,
          videoUrl: data.videoUrl || curso.videoUrl,
          firmaServidor: data.firmaServidor
        });
      } else if (modoAccion === 'zoom') {
        abrirEnlaceExternoSeguro(data.enlaceSede || curso.enlaceSede || 'https://zoom.us');
      } else if (modoAccion === 'sede') {
        setLaboratorioSeleccionado({
          ...curso,
          enlaceSede: data.enlaceSede || curso.enlaceSede,
          firmaServidor: data.firmaServidor
        });
      }
    } catch {
      const matriculadoLocal = esAdmin || esDocente || matriculas.some(m => m.usuario_alumno === usernameActual && Number(m.curso_id) === Number(curso.id));
      if (!matriculadoLocal) {
        mostrarAviso('🔒 Acceso restringido: No registras matrícula activa en este curso.', 'error');
        return;
      }
      if (modoAccion === 'grabacion') setVideoActivo(curso);
      if (modoAccion === 'zoom') abrirEnlaceExternoSeguro(curso.enlaceSede);
      if (modoAccion === 'sede') setLaboratorioSeleccionado(curso);
    }
  };

  // =========================================================================
  // PROTECCIÓN 2: ABRIR LIBRO CON ENLACE TEMPORAL SILENCIOSO EN SERVIDOR
  // =========================================================================
  const abrirLibroConEnlaceTemporal = async (libro) => {
    registrarEventoGA4('file_download', { item_name: `Lectura Flipbook 3D: ${libro.titulo}` });

    // Si el libro fue subido localmente como PDF, recuperar sus bytes desde IndexedDB
    let pdfBytesLocal = null;
    if (libro.pdfStorageKey) {
      pdfBytesLocal = await obtenerPdfDeIndexedDB(libro.pdfStorageKey);
    }

    const abrirVisor = () => {
      setLibroSeleccionado({
        pdfUrl: libro.pdfUrl || libro.archivoPdf || '',
        pdfData: pdfBytesLocal || libro.pdfData || null,
        titulo: libro.titulo
      });
    };

    try {
      const res = await fetch(`${API_BASE}/seguridad/enlace-pdf-temporal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario: usernameActual || 'estudiante',
          libro_id: libro.id
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setInfoTokenPdf({
          titulo: libro.titulo,
          token: data.tokenTemporal,
          expira: new Date(data.expiraEn).toLocaleTimeString(),
          endpoint: `${API_BASE}/seguridad/descargar-pdf/${data.tokenTemporal}`
        });
      }
      abrirVisor();
    } catch (err) {
      abrirVisor();
    }
  };

  // =========================================================================
  // PROTECCIÓN 6: EVALUACIONES PARA ESTUDIANTES VALIDADAS EN BACKEND
  // =========================================================================
  const abrirEvaluacionSegura = async (curso) => {
    setResultadoExamenServidor(null);
    setRespuestasExamen({});
    setModalEvaluacionCurso(curso);
    registrarEventoGA4('select_content', { item_name: `Inicio Evaluación: ${curso.titulo}` });
    try {
      const res = await fetch(`${API_BASE}/seguridad/preguntas-evaluacion/${curso.id}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.preguntas)) {
        setPreguntasExamen(data.preguntas);
      }
    } catch (e) {}
  };

  const enviarEvaluacionAlServidor = async (e) => {
    e.preventDefault();
    if (!modalEvaluacionCurso) return;
    try {
      const res = await fetch(`${API_BASE}/seguridad/evaluar-examen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario: usernameActual,
          curso_id: modalEvaluacionCurso.id,
          respuestas: respuestasExamen
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setResultadoExamenServidor(data);
        cargarDatosSeguridadServidor(usernameActual);
      }
    } catch {
      mostrarAviso('No se pudo conectar con el servidor para calificar la evaluación.', 'error');
    }
  };

  // =========================================================================
  // PROTECCIÓN 7: SUBIDA DE ARCHIVOS PARA ESTUDIANTES VALIDADA EN BACKEND
  // =========================================================================
  const handleSeleccionarArchivo = (e) => {
    const file = e.target.files && e.target.files[0];
    setEstadoValidacionArchivo(null);
    if (file) {
      setArchivoSeleccionado(file);
    }
  };

  const enviarArchivoAlServidor = async (e) => {
    e.preventDefault();
    if (!archivoSeleccionado || !modalSubirArchivoCurso) return;

    setEstadoValidacionArchivo({ tipo: 'info', texto: 'Verificando archivo y subiendo entrega...' });

    const lector = new FileReader();
    lector.onload = async () => {
      try {
        const res = await fetch(`${API_BASE}/seguridad/validar-archivo`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            usuario: usernameActual,
            curso_id: modalSubirArchivoCurso.id,
            nombre_archivo: archivoSeleccionado.name,
            tamano_bytes: archivoSeleccionado.size,
            contenido_base64: lector.result
          })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setEstadoValidacionArchivo({
            tipo: 'exito',
            texto: `${data.message}`
          });
          setArchivoSeleccionado(null);
          cargarDatosSeguridadServidor(usernameActual);
        } else {
          setEstadoValidacionArchivo({
            tipo: 'error',
            texto: data.message || 'El archivo no cumple con los requisitos de seguridad.'
          });
        }
      } catch (err) {
        setEstadoValidacionArchivo({
          tipo: 'error',
          texto: 'Error de conexión al subir el archivo.'
        });
      }
    };
    lector.readAsDataURL(archivoSeleccionado);
  };

  const confirmarPagoOrdenEnServidor = (codigoOrden) => {
    setOrdenPendienteConfirmar(codigoOrden);
    setAlumnoOrdenInput(alumnoSeleccionadoMatricula || 'dflores');
  };

  const ejecutarConfirmacionPagoOrden = async (e) => {
    e.preventDefault();
    if (!ordenPendienteConfirmar || !alumnoOrdenInput.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/seguridad/confirmar-pago-servidor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigo_orden: ordenPendienteConfirmar,
          usuario_alumno: alumnoOrdenInput.trim(),
          rol_ejecutor: rolUsuario
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        mostrarAviso(data.message || 'Pago verificado y matrícula activada.', 'exito');
        setOrdenPendienteConfirmar(null);
        cargarDatosSeguridadServidor(usernameActual);
        cargarMatriculasDesdeBD();
      } else {
        mostrarAviso(data.message || 'No se pudo confirmar la orden.', 'error');
      }
    } catch {
      mostrarAviso('Error de conexión al confirmar la orden.', 'error');
    }
  };

  // =========================================================================
  // CREACIÓN Y GESTIÓN DE CURSOS (DOCENTES Y ADMIN - PERSISTENCIA REAL FIJA)
  // =========================================================================
  const handleCrearCursoBD = async (e) => {
    e.preventDefault();
    setErrorCursoForm('');
    const validacion = validateCourseForm(nuevoCursoForm);
    if (!validacion.valid) {
      setErrorCursoForm(validacion.error);
      return;
    }

    setGuardandoCurso(true);
    const temarioArray = nuevoCursoForm.temarioTexto
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);
    const payload = {
      ...nuevoCursoForm,
      titulo: nuevoCursoForm.titulo.trim(),
      categoria: nuevoCursoForm.categoria.trim(),
      descripcion: nuevoCursoForm.descripcion.trim(),
      precio: Number(nuevoCursoForm.precio),
      temario: temarioArray.length > 0 ? temarioArray : ['Módulo 1: Fundamentos', 'Módulo 2: Laboratorio Práctico'],
      imagen_url: nuevoCursoForm.imagen_url.trim() || DEFAULT_CURSO_IMG,
      video_demo_url: nuevoCursoForm.video_demo_url.trim() || DEFAULT_CURSO_VIDEO_DEMO,
      creado_por: usernameActual || 'docente',
      rol_creador: rolUsuario || 'docente'
    };

    let idAsignado = Date.now();
    let dbIdServidor = null;
    let guardadoEnServidor = false;

    try {
      const res = await fetch(`${API_BASE}/catalogo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.success && data.id) {
          dbIdServidor = Number(data.id);
          // Evitar colisión con los 10 cursos base si la tabla en BD inició AUTO_INCREMENT en 1
          idAsignado = dbIdServidor <= 10 ? 100000 + dbIdServidor : dbIdServidor;
          guardadoEnServidor = true;
        }
      }
    } catch (error) {
      // Se fijará localmente aunque el servidor esté reiniciando o sin conexión
    }

    const nuevoCursoObj = normalizeCourse(
      {
        ...payload,
        id: idAsignado,
        dbId: dbIdServidor || idAsignado,
        estado: 'activo',
        esPersonalizado: true,
        creadoPor: usernameActual || usuarioLogueado || 'docente'
      },
      idAsignado
    );

    // Persistir SIEMPRE en localStorage para que jamás desaparezca al recargar
    const localesPrevios = readJsonStorage(STORAGE_KEY_CURSOS_LOCAL, []);
    const localesActualizados = [
      ...localesPrevios.filter(
        c => String(c.id) !== String(nuevoCursoObj.id) &&
          String(c.titulo || '').trim().toLowerCase() !== nuevoCursoObj.titulo.toLowerCase()
      ),
      nuevoCursoObj
    ];
    writeJsonStorage(STORAGE_KEY_CURSOS_LOCAL, localesActualizados);

    const estadosPrevios = readJsonStorage(STORAGE_KEY_CURSOS_ESTADOS, {});
    estadosPrevios[String(nuevoCursoObj.id)] = 'activo';
    writeJsonStorage(STORAGE_KEY_CURSOS_ESTADOS, estadosPrevios);

    const eliminadosPrevios = readJsonStorage(STORAGE_KEY_CURSOS_ELIMINADOS, []);
    if (eliminadosPrevios.some(id => String(id) === String(nuevoCursoObj.id))) {
      writeJsonStorage(
        STORAGE_KEY_CURSOS_ELIMINADOS,
        eliminadosPrevios.filter(id => String(id) !== String(nuevoCursoObj.id))
      );
    }

    setCursosCatalogo(prev =>
      mergeCourses({
        baseCourses: prev,
        localCourses: localesActualizados,
        statusOverrides: estadosPrevios,
        deletedIds: readJsonStorage(STORAGE_KEY_CURSOS_ELIMINADOS, [])
      })
    );

    // Cambiar automáticamente al filtro correspondiente (Virtual/Presencial) para verlo de inmediato
    setModalidadFiltro(nuevoCursoObj.tipo.toLowerCase());
    setBusqueda('');
    setNuevoCursoForm({
      titulo: '',
      categoria: 'Robótica',
      descripcion: '',
      precio: '120',
      duracion: '5 Semanas (20 Horas)',
      imagen_url: '',
      video_demo_url: '',
      temarioTexto: 'Módulo 1: Fundamentos\nMódulo 2: Laboratorio Práctico',
      tipo: 'Virtual',
      horario: 'Martes y Jueves - 7:00 PM',
      instructor: usuarioLogueado || 'Ing. Fabrizio Barzola',
      enlaceSede: 'https://zoom.us/j/9876543210'
    });
    setGuardandoCurso(false);
    setModalNuevoCurso(false);
    setNotificacionCatalogo(
      guardadoEnServidor
        ? `✓ Curso "${nuevoCursoObj.titulo}" guardado en la Base de Datos y fijado permanentemente.`
        : `✓ Curso "${nuevoCursoObj.titulo}" fijado permanentemente en el catálogo.`
    );
    setTimeout(() => setNotificacionCatalogo(''), 5500);
  };

  const handleToggleEstadoCurso = async (curso) => {
    const nuevoEstado = curso.estado === 'inactivo' ? 'activo' : 'inactivo';
    const estadosPrevios = readJsonStorage(STORAGE_KEY_CURSOS_ESTADOS, {});
    estadosPrevios[String(curso.id)] = nuevoEstado;
    writeJsonStorage(STORAGE_KEY_CURSOS_ESTADOS, estadosPrevios);

    const localesPrevios = readJsonStorage(STORAGE_KEY_CURSOS_LOCAL, []);
    if (localesPrevios.some(c => String(c.id) === String(curso.id))) {
      writeJsonStorage(
        STORAGE_KEY_CURSOS_LOCAL,
        localesPrevios.map(c => (String(c.id) === String(curso.id) ? { ...c, estado: nuevoEstado } : c))
      );
    }

    setCursosCatalogo(prev => prev.map(c => (String(c.id) === String(curso.id) ? { ...c, estado: nuevoEstado } : c)));
    const targetDbId = curso.dbId || curso.id;
    try {
      await fetch(`${API_BASE}/catalogo/${targetDbId}/estado`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });
    } catch {
      // Estado ya respaldado en localStorage
    }
  };

  const handleEliminarCursoPersonalizado = async (curso) => {
    const localesPrevios = readJsonStorage(STORAGE_KEY_CURSOS_LOCAL, []);
    writeJsonStorage(
      STORAGE_KEY_CURSOS_LOCAL,
      localesPrevios.filter(c => String(c.id) !== String(curso.id))
    );
    const eliminadosPrevios = readJsonStorage(STORAGE_KEY_CURSOS_ELIMINADOS, []);
    const idsAEliminar = [curso.id, ...(curso.dbId ? [curso.dbId] : [])];
    const nuevosEliminados = [...eliminadosPrevios];
    idsAEliminar.forEach((idVal) => {
      if (!nuevosEliminados.some(id => String(id) === String(idVal))) {
        nuevosEliminados.push(idVal);
      }
    });
    writeJsonStorage(STORAGE_KEY_CURSOS_ELIMINADOS, nuevosEliminados);
    setCursosCatalogo(prev => prev.filter(c => String(c.id) !== String(curso.id)));
    const targetDbId = curso.dbId || curso.id;
    try {
      await fetch(`${API_BASE}/catalogo/${targetDbId}`, { method: 'DELETE' });
    } catch {
      // Eliminación ya respaldada en localStorage
    }
  };

  // =========================================================================
  // CREACIÓN Y GESTIÓN DE LIBROS PDF (DOCENTES Y ADMIN - COMPATIBLE CON CELULAR)
  // =========================================================================
  const handleSeleccionarPortadaLibro = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorLibroForm('La portada debe ser una imagen (.jpg, .png o .webp).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPortadaPreviewNuevoLibro(reader.result);
        setNuevoLibroForm(prev => ({ ...prev, portada: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCrearLibroBD = async (e) => {
    e.preventDefault();
    setErrorLibroForm('');
    const validacion = validateBookForm({
      titulo: nuevoLibroForm.titulo,
      autor: nuevoLibroForm.autor,
      pdfUrl: nuevoLibroForm.pdfUrl,
      pdfFile: archivoPdfNuevoLibro,
      portada: nuevoLibroForm.portada
    });
    if (!validacion.valid) {
      setErrorLibroForm(validacion.error);
      return;
    }

    setGuardandoLibro(true);
    let nuevoId = Date.now();
    let pdfStorageKey = '';
    let pdfDataParaServidor = '';
    const pdfUrlFinal = nuevoLibroForm.pdfUrl.trim();

    try {
      if (archivoPdfNuevoLibro) {
        pdfStorageKey = `pdf_libro_${nuevoId}`;
        const arrayBuffer = await archivoPdfNuevoLibro.arrayBuffer();
        await guardarPdfEnIndexedDB(pdfStorageKey, arrayBuffer);

        // Si el PDF pesa hasta 10 MB, enviarlo también en Base64 al backend para compartirlo con otros dispositivos
        if (archivoPdfNuevoLibro.size <= 10 * 1024 * 1024) {
          pdfDataParaServidor = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () => resolve('');
            reader.readAsDataURL(archivoPdfNuevoLibro);
          });
        }
      }

      const payloadLibro = {
        titulo: nuevoLibroForm.titulo.trim(),
        autor: nuevoLibroForm.autor.trim(),
        categoria: nuevoLibroForm.categoria.trim() || 'mecatronica',
        modulo: nuevoLibroForm.modulo.trim() || nuevoLibroForm.categoria.trim() || 'Biblioteca Digital',
        descripcion: nuevoLibroForm.descripcion.trim() || 'Material bibliográfico técnico en formato PDF interactivo compatible con PC y celular.',
        portada: nuevoLibroForm.portada.trim() || DEFAULT_LIBRO_PORTADA,
        pdfUrl: pdfUrlFinal,
        pdfData: pdfDataParaServidor,
        creado_por: usernameActual || 'docente',
        rol_creador: rolUsuario || 'docente'
      };

      let guardadoEnServidor = false;
      let dbIdLibro = null;
      try {
        const res = await fetch(`${API_BASE}/libros`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadLibro)
        });
        const data = await res.json();
        if (res.ok && data && data.success && data.id) {
          dbIdLibro = Number(data.id);
          nuevoId = LIBROS_BASE_SISTEMA.some(b => Number(b.id) === dbIdLibro)
            ? 200000 + dbIdLibro
            : dbIdLibro;
          guardadoEnServidor = true;
        }
      } catch {
        // Persistirá localmente en localStorage + IndexedDB
      }

      const nuevoLibroObj = normalizeBook(
        {
          id: nuevoId,
          dbId: dbIdLibro || undefined,
          titulo: payloadLibro.titulo,
          autor: payloadLibro.autor,
          categoria: payloadLibro.categoria,
          modulo: payloadLibro.modulo,
          descripcion: payloadLibro.descripcion,
          portada: payloadLibro.portada,
          pdfUrl: pdfUrlFinal || (guardadoEnServidor && dbIdLibro ? `${API_BASE}/libros/${dbIdLibro}/pdf` : ''),
          pdfStorageKey,
          esPersonalizado: true,
          creadoPor: usernameActual || usuarioLogueado || 'docente'
        },
        nuevoId
      );

      const librosLocalesPrevios = readJsonStorage(STORAGE_KEY_LIBROS_LOCAL, []);
      const librosLocalesActualizados = [
        ...librosLocalesPrevios.filter(
          l => String(l.id) !== String(nuevoLibroObj.id) &&
            String(l.titulo || '').trim().toLowerCase() !== nuevoLibroObj.titulo.toLowerCase()
        ),
        nuevoLibroObj
      ];
      writeJsonStorage(STORAGE_KEY_LIBROS_LOCAL, librosLocalesActualizados);

      setLibrosBiblioteca(prev =>
        mergeBooks({
          baseBooks: prev,
          localBooks: librosLocalesActualizados,
          deletedIds: readJsonStorage(STORAGE_KEY_LIBROS_ELIMINADOS, [])
        })
      );

      setNuevoLibroForm({
        titulo: '',
        autor: usuarioLogueado || '',
        categoria: 'mecatronica',
        modulo: 'Sistemas de Control y PLC',
        descripcion: '',
        portada: '',
        pdfUrl: ''
      });
      setArchivoPdfNuevoLibro(null);
      setPortadaPreviewNuevoLibro('');
      setModalNuevoLibro(false);
      setNotificacionBiblioteca(
        guardadoEnServidor
          ? `✓ Libro "${nuevoLibroObj.titulo}" agregado y listo para leer en PDF (PC y Celular).`
          : `✓ Libro "${nuevoLibroObj.titulo}" fijado en Biblioteca Virtual y listo para leer en PDF (PC y Celular).`
      );
      setTimeout(() => setNotificacionBiblioteca(''), 5500);
    } catch {
      setErrorLibroForm('No se pudo procesar el archivo PDF seleccionado.');
    } finally {
      setGuardandoLibro(false);
    }
  };

  const handleEliminarLibroPersonalizado = async (libro) => {
    const localesPrevios = readJsonStorage(STORAGE_KEY_LIBROS_LOCAL, []);
    writeJsonStorage(
      STORAGE_KEY_LIBROS_LOCAL,
      localesPrevios.filter(l => String(l.id) !== String(libro.id))
    );
    const eliminadosPrevios = readJsonStorage(STORAGE_KEY_LIBROS_ELIMINADOS, []);
    const idsAEliminar = [libro.id, ...(libro.dbId ? [libro.dbId] : [])];
    const nuevosEliminados = [...eliminadosPrevios];
    idsAEliminar.forEach((idVal) => {
      if (!nuevosEliminados.some(id => String(id) === String(idVal))) {
        nuevosEliminados.push(idVal);
      }
    });
    writeJsonStorage(STORAGE_KEY_LIBROS_ELIMINADOS, nuevosEliminados);
    if (libro.pdfStorageKey) {
      await eliminarPdfDeIndexedDB(libro.pdfStorageKey);
    }
    setLibrosBiblioteca(prev => prev.filter(l => String(l.id) !== String(libro.id)));
    const targetDbId = libro.dbId || libro.id;
    try {
      await fetch(`${API_BASE}/libros/${targetDbId}`, { method: 'DELETE' });
    } catch {
      // Eliminación ya respaldada localmente
    }
  };

  // =========================================================================
  // FUNCIONES DE MATRÍCULA DE ALUMNOS
  // =========================================================================
  const handleAsignarCursoAlumno = async (e) => {
    e.preventDefault();
    if (!alumnoSeleccionadoMatricula) {
      mostrarAviso('Selecciona un alumno antes de matricular.', 'error');
      return;
    }
    const nuevaMat = { usuario_alumno: alumnoSeleccionadoMatricula, curso_id: Number(cursoSeleccionadoMatricula) };
    if (!matriculas.some(m => m.usuario_alumno === nuevaMat.usuario_alumno && Number(m.curso_id) === nuevaMat.curso_id)) {
      setMatriculas([...matriculas, nuevaMat]);
    }
    try {
      await fetch(`${API_BASE}/matriculas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevaMat)
      });
      mostrarAviso(`✓ Curso asignado exitosamente al estudiante @${alumnoSeleccionadoMatricula}.`, 'exito');
    } catch {
      mostrarAviso(`✓ Matrícula registrada localmente para @${alumnoSeleccionadoMatricula}.`, 'exito');
    }
  };

  const handleQuitarCursoAlumno = async (usuario_alumno, curso_id) => {
    setMatriculas(matriculas.filter(m => !(m.usuario_alumno === usuario_alumno && Number(m.curso_id) === Number(curso_id))));
    try {
      await fetch(`${API_BASE}/matriculas/${usuario_alumno}/${curso_id}`, { method: 'DELETE' });
    } catch (err) {}
  };

  // =========================================================================
  // ENVÍO DE MENSAJES EN TIEMPO REAL
  // =========================================================================
  const handleEnviarMensajeBD = async (e) => {
    e.preventDefault();
    if (!contenidoMsg.trim() || !contactoActivoChat) return;

    setEstadoEnvioMsg('Enviando...');
    const remitenteReal = (usernameActual || usuarioLogueado || 'usuario').trim();

    const nuevoMensaje = {
      remitente: remitenteReal,
      rol_remitente: rolUsuario || 'alumno',
      destinatario: contactoActivoChat.trim(),
      asunto: asuntoMsg.trim() || 'Chat Académico',
      contenido: contenidoMsg.trim(),
      fecha_envio: new Date().toISOString()
    };

    try {
      const res = await fetch(`${API_BASE}/mensajes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevoMensaje)
      });
      const data = await res.json();

      if (res.ok && data.success !== false) {
        const msgConfirmado = { ...nuevoMensaje, id: data.id || Date.now() };
        setMensajesBD(prev => [...prev, msgConfirmado]);
        setContenidoMsg('');
        setAsuntoMsg('');
        setEstadoEnvioMsg('✓ Enviado');
        cargarMensajesDesdeBD(remitenteReal);
        setTimeout(() => setEstadoEnvioMsg(''), 2500);
      } else {
        setEstadoEnvioMsg('⚠️ No se pudo entregar.');
      }
    } catch (err) {
      setEstadoEnvioMsg('❌ Error de red.');
    }
  };

  // =========================================================================
  // GESTIÓN DE USUARIOS CONECTADA A LA BASE DE DATOS (EXCLUSIVO ADMIN)
  // =========================================================================
  const abrirModalCrearUsuario = () => {
    setModoEdicion(false);
    setUsuarioForm({ id: null, usuario: '', password: '', nombres: '', rol: 'alumno' });
    setMensajeUserMsg('');
    setModalUsuario(true);
  };

  const abrirModalEditarUsuario = (u) => {
    setModoEdicion(true);
    setUsuarioForm({ id: u.id, usuario: u.usuario, password: '', nombres: u.nombres, rol: u.rol });
    setMensajeUserMsg('');
    setModalUsuario(true);
  };

  const handleGuardarUsuario = async (e) => {
    e.preventDefault();
    const usuarioLimpio = usuarioForm.usuario.replace(/[^a-zA-Z0-9._-]/g, '').trim();

    if (!modoEdicion) {
      if (!usuarioForm.password) return setMensajeUserMsg('Debes asignarle una contraseña al nuevo usuario.');
      try {
        const res = await fetch(`${API_BASE}/auth/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            usuario: usuarioLimpio,
            password: usuarioForm.password,
            nombres: usuarioForm.nombres,
            rol: usuarioForm.rol
          })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          await cargarUsuariosDesdeBD();
          setModalUsuario(false);
          mostrarAviso(`✓ Usuario @${usuarioLimpio} creado en la Base de Datos con éxito.`, 'exito');
        } else {
          setMensajeUserMsg(data.message || 'El usuario ya existe o hubo un error.');
        }
      } catch (err) {
        setMensajeUserMsg('Error al conectar con la Base de Datos.');
      }
    } else {
      try {
        const res = await fetch(`${API_BASE}/auth/users/${usuarioForm.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombres: usuarioForm.nombres, rol: usuarioForm.rol })
        });
        if (res.ok) {
          await cargarUsuariosDesdeBD();
          setModalUsuario(false);
        }
      } catch (err) {
        setMensajeUserMsg('Error al actualizar en la Base de Datos.');
      }
    }
  };

  const toggleEstadoUsuario = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === 'activo' ? 'inactivo' : 'activo';
    try {
      await fetch(`${API_BASE}/auth/users/${id}/estado`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });
      cargarUsuariosDesdeBD();
    } catch (error) {}
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPasswordInput) return;
    try {
      const res = await fetch(`${API_BASE}/auth/users/${userToReset.id}/reset-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPasswordInput })
      });
      if (res.ok) {
        mostrarAviso(`✓ Contraseña del usuario '${userToReset.usuario}' actualizada en la Base de Datos.`, 'exito');
        setModalResetPass(false);
        setNewPasswordInput('');
        setUserToReset(null);
      }
    } catch {
      mostrarAviso('Error al cambiar la contraseña en el servidor.', 'error');
    }
  };

  // =========================================================================
  // LOGIN CON CONTROL DE SESIONES Y EVENTO GTM/GA4
  // =========================================================================
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [mensaje, setMensaje] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (tiempoBloqueo > 0) return;
    if (!aceptaDatosLogin) return setMensaje('Debes aceptar la Política de Privacidad para continuar.');

    const usuarioSanitizado = usuario.replace(/[^a-zA-Z0-9._-]/g, '').trim();
    setMensaje('Verificando credenciales...');

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario: usuarioSanitizado, password })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        const nombreUsr = data.user.nombres || data.user.usuario;
        const rolUsr = data.user.usuario === 'admin' ? 'admin' : (data.user.rol || 'alumno');

        const etiquetaDispositivo = `${navigator.platform || 'Dispositivo'} (${window.innerWidth}x${window.innerHeight})`;
        try {
          const resSes = await fetch(`${API_BASE}/seguridad/registrar-sesion`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario: data.user.usuario, dispositivo: etiquetaDispositivo })
          });
          const dataSes = await resSes.json();
          if (dataSes.success && dataSes.sesionToken) {
            setSesionToken(dataSes.sesionToken);
            setDispositivoActual(etiquetaDispositivo);
            localStorage.setItem('sesionToken', dataSes.sesionToken);
            localStorage.setItem('dispositivoActual', etiquetaDispositivo);
          }
        } catch (e) {}

        registrarEventoGA4('login', {
          metodo: `Ingreso Aula Virtual (@${data.user.usuario} - ${rolUsr})`
        });

        setUsuarioLogueado(nombreUsr);
        setUsernameActual(data.user.usuario);
        setRolUsuario(rolUsr);
        setSesionIniciada(true);
        setMostrarModalLogin(false);
        setMensaje('');
        setIntentosFallidos(0);
        localStorage.setItem('sesionIniciada', 'true');
        localStorage.setItem('usuarioLogueado', nombreUsr);
        localStorage.setItem('usernameActual', data.user.usuario);
        localStorage.setItem('rolUsuario', rolUsr);
      } else {
        const nuevosIntentos = intentosFallidos + 1;
        setIntentosFallidos(nuevosIntentos);
        if (nuevosIntentos >= 3) {
          setTiempoBloqueo(30);
          setMensaje('⚠️ Demasiados intentos fallidos. Bloqueado por 30 segundos.');
        } else {
          setMensaje(`${data.message || 'Credenciales incorrectas'} (${nuevosIntentos}/3)`);
        }
      }
    } catch (error) {
      setMensaje('Error de conexión con el servidor.');
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem('sesionIniciada');
    localStorage.removeItem('usuarioLogueado');
    localStorage.removeItem('usernameActual');
    localStorage.removeItem('rolUsuario');
    localStorage.removeItem('sesionToken');
    setSesionIniciada(false);
    setUsuario('');
    setPassword('');
    setRolUsuario('');
    setUsernameActual('');
    setSesionToken('');
    setVideoActivo(null);
    setLaboratorioSeleccionado(null);
    setLibroSeleccionado(null);
  };

  const renderToastAviso = () => {
    if (!toastAviso) return null;
    const colores = toastAviso.tipo === 'error'
      ? { bg: '#7f1d1d', border: '#ef4444', color: '#fef2f2' }
      : toastAviso.tipo === 'exito'
        ? { bg: '#064e3b', border: '#10b981', color: '#ecfdf5' }
        : { bg: '#0f172a', border: '#38bdf8', color: '#f8fafc' };
    return (
      <div
        role="alert"
        className="psm-toast-aviso"
        style={{
          background: colores.bg,
          color: colores.color,
          border: `1px solid ${colores.border}`
        }}
      >
        <span>{toastAviso.texto}</span>
        <button
          type="button"
          onClick={() => setToastAviso(null)}
          aria-label="Cerrar notificación"
          style={{ background: 'none', border: 'none', color: colores.color, cursor: 'pointer', fontSize: '15px', fontWeight: 'bold', flexShrink: 0 }}
        >
          ✕
        </button>
      </div>
    );
  };

  const renderModalPrivacidad = () => {
    if (!modalPrivacidadAbierto) return null;
    return (
      <div onClick={() => setModalPrivacidadAbierto(false)} className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.88)', backdropFilter: 'blur(6px)', zIndex: 99999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div onClick={e => e.stopPropagation()} className="psm-modal-card" style={{ background: '#1e293b', color: '#f8fafc', border: '1px solid #334155', borderRadius: '16px', maxWidth: '500px', width: '100%', padding: '24px', position: 'relative', boxShadow: '0 25px 50px rgba(0,0,0,0.6)' }}>
          <button onClick={() => setModalPrivacidadAbierto(false)} style={{ position: 'absolute', top: '14px', right: '14px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', padding: '5px 10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>Cerrar ✕</button>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#fff', paddingRight: '78px' }}>Política de Privacidad (Ley N° 29733)</h3>
          <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: '1.6', margin: '0 0 20px 0' }}>
            Tus datos personales y credenciales son protegidos mediante cifrado seguro y se utilizan exclusivamente para la gestión académica, control de acceso y coordinación de matrículas dentro del Aula Virtual PORTICO SANMARCOS.
          </p>
          <div style={{ textAlign: 'right' }}>
            <button onClick={() => { setAceptaDatosLogin(true); setAceptaDatosCarrito(true); setModalPrivacidadAbierto(false); }} style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>
              Entendido y Aceptar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // MODAL EJECUTIVO INTEGRADO PARA VER SITEMAP.XML, ROBOTS.TXT Y SCHEMA JSON-LD SIN SALIR A PESTAÑA NEGRA
  const renderModalArchivoTecnico = () => {
    if (!modalArchivoTecnico || !ARCHIVOS_TECNICOS_SEO[modalArchivoTecnico]) return null;
    const info = ARCHIVOS_TECNICOS_SEO[modalArchivoTecnico];

    const copiarCodigo = () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(info.codigo);
        setCopiadoExito(true);
        setTimeout(() => setCopiadoExito(false), 2000);
      }
    };

    return (
      <div onClick={() => setModalArchivoTecnico(null)} className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(8px)', zIndex: 99999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div onClick={e => e.stopPropagation()} style={{ background: '#0f172a', color: '#f8fafc', border: '1px solid #38bdf8', borderRadius: '18px', maxWidth: '760px', width: '100%', maxHeight: '90dvh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 60px rgba(0,0,0,0.75)' }}>
          <div style={{ padding: '16px 20px', background: '#161f33', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <span style={{ fontSize: '11px', color: '#34d399', fontWeight: 'bold', textTransform: 'uppercase' }}>✓ Archivo Oficial Verificado en Producción</span>
              <h3 style={{ margin: '2px 0 0 0', fontSize: '17px', color: '#ffffff' }}>{info.titulo}</h3>
            </div>
            <button onClick={() => setModalArchivoTecnico(null)} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', padding: '7px 14px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', flexShrink: 0 }}>
              Cerrar ✕
            </button>
          </div>

          <div style={{ padding: '20px 24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', lineHeight: '1.5' }}>
              {info.subtitulo}
            </p>
            <pre style={{ margin: 0, padding: '16px', background: '#020617', border: '1px solid #1e293b', borderRadius: '12px', color: '#38bdf8', fontSize: '12.5px', lineHeight: '1.55', overflowX: 'auto', fontFamily: 'Consolas, Monaco, monospace' }}>
              {info.codigo}
            </pre>
          </div>

          <div style={{ padding: '14px 24px', background: '#161f33', borderTop: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <button onClick={copiarCodigo} style={{ background: '#1e293b', color: '#38bdf8', border: '1px solid #334155', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>
              {copiadoExito ? '✓ Código Copiado al Portapapeles' : '📋 Copiar Código Fuente'}
            </button>
            <div style={{ display: 'flex', gap: '10px' }}>
              <a href={info.urlPura} target="_blank" rel="noreferrer" style={{ background: '#2563eb', color: '#fff', padding: '8px 16px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', fontSize: '12px' }}>
                Abrir URL Pura ({info.urlPura}) ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [modalidadFiltro, setModalidadFiltro] = useState('virtual');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todas');
  const [busqueda, setBusqueda] = useState('');

  const seccionInicioRef = useRef(null);
  const seccionPerfilRef = useRef(null);
  const seccionCursosRef = useRef(null);
  const seccionDocentesRef = useRef(null);
  const seccionBibliotecaRef = useRef(null);
  const seccionMensajesRef = useRef(null);
  const seccionSeoAnalyticsRef = useRef(null);
  const seccionSeguridadRef = useRef(null);
  const seccionUsuariosRef = useRef(null);

  const irASeccion = (ref) => {
    setMenuMovilAbierto(false);
    if (ref && ref.current) ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // =========================================================================
  // BANNERS HERO PRINCIPALES (3 TÍTULOS CON IMÁGENES VERIFICADAS Y BOLITAS)
  // =========================================================================
  const [bannerActual, setBannerActual] = useState(0);
  const bannersHero = [
    {
      tag: 'PÓRTICO SAN MARCOS | AULA VIRTUAL',
      titulo: 'Excelencia Académica y Tecnológica,',
      subtitulo: 'Formación de alto impacto para el futuro.',
      statsNum: '+ 35 MIL',
      statsTxt: 'Estudiantes Registrados',
      img: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1000&auto=format&fit=crop'
    },
    {
      tag: 'BIBLIOTECA VIRTUAL & LIBROS INTERACTIVOS',
      titulo: 'Accede a Textos y Manuales Técnicos,',
      subtitulo: 'Visor estilo Flipbook 3D digital para tus estudios.',
      statsNum: '100%',
      statsTxt: 'Material Digital Gratuito',
      img: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=1000&auto=format&fit=crop'
    },
    {
      tag: 'LABORATORIOS DE AUTOMATIZACIÓN Y ROBÓTICA',
      titulo: 'Sesiones Prácticas en Banco de Pruebas,',
      subtitulo: 'Infraestructura acreditada de primer nivel.',
      statsNum: '+ 150',
      statsTxt: 'Prácticas Habilitadas',
      img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1000&auto=format&fit=crop'
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => setBannerActual((prev) => (prev + 1) % bannersHero.length), 5500);
    return () => clearInterval(interval);
  }, [bannersHero.length]);

  const [videoActivo, setVideoActivo] = useState(null);
  const [laboratorioSeleccionado, setLaboratorioSeleccionado] = useState(null);
  const [libroSeleccionado, setLibroSeleccionado] = useState(null);

  // Libros del sílabo (incluye también libros personalizados agregados por Admin o Docentes)
  const ejemplosLibrosSilabo = [
    ...EJEMPLOS_LIBROS_SILABO_BASE,
    ...librosBiblioteca.filter(l => l.esPersonalizado)
  ];

  const listaLibros = librosBiblioteca;

  const docentesDestacados = [
    { id: 1, nombre: 'Ing. Fabrizio Barzola', especialidad: 'Especialista en Robótica, ESP32 y Microcontroladores', sede: 'Sede San Miguel - Av. Federico Gallese N° 370', foto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=600&auto=format&fit=crop' },
    { id: 2, nombre: 'Ing. Carlos Mendoza', especialidad: 'Experto en PLC Siemens TIA Portal y Electrónica de Potencia', sede: 'Sede San Miguel - Lab Electrónica', foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop' },
    { id: 3, nombre: 'Ing. Luis Alvarado', especialidad: 'Consultor en Neumática, Electroneumática e ISO 1219', sede: 'Sede San Miguel - Lab Neumática', foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600&auto=format&fit=crop' },
    { id: 4, nombre: 'Dra. María Fernández', especialidad: 'Doctora en Procesamiento Digital de Señales y MATLAB', sede: 'Campus Virtual', foto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop' }
  ];

  const misCursosMatriculados = cursosCatalogo.filter(c =>
    matriculas.some(m => m.usuario_alumno === usernameActual && Number(m.curso_id) === Number(c.id))
  );

  const clasesInternasFiltradas = cursosCatalogo.filter(item => {
    if (!puedeGestionarCursos && item.estado === 'inactivo') return false;
    const tipoFiltro = item.tipo ? item.tipo.toLowerCase() : 'virtual';
    const coincideModalidad = tipoFiltro === modalidadFiltro.toLowerCase();
    const coincideCategoria = categoriaSeleccionada === 'todas' || item.categoria === categoriaSeleccionada;
    const busqMin = busqueda.toLowerCase();
    const coincideBusqueda = item.titulo.toLowerCase().includes(busqMin) || (item.instructor && item.instructor.toLowerCase().includes(busqMin));
    return coincideModalidad && coincideCategoria && coincideBusqueda;
  });

  // Filtrado de contactos y mensajes para el Chat Moderno Oscuro
  const contactosChat = listaUsuarios.filter(u =>
    u.usuario !== usernameActual &&
    (u.nombres.toLowerCase().includes(busquedaContactoChat.toLowerCase()) ||
     u.usuario.toLowerCase().includes(busquedaContactoChat.toLowerCase()) ||
     u.rol.toLowerCase().includes(busquedaContactoChat.toLowerCase()))
  );

  const mensajesConversacionActiva = mensajesBD.filter(m => {
    const rem = (m.remitente || '').toLowerCase();
    const dest = (m.destinatario || '').toLowerCase();
    const yo = (usernameActual || '').toLowerCase();
    const activo = (contactoActivoChat || '').toLowerCase();

    if (activo === 'todos') {
      if (esAdmin && modoSupervisionAdmin) return true;
      return dest === 'todos';
    }

    if (esAdmin && modoSupervisionAdmin) {
      return rem === activo || dest === activo;
    }

    return (rem === yo && dest === activo) || (rem === activo && dest === yo);
  });

  const infoContactoSeleccionado = contactoActivoChat === 'todos'
    ? { nombres: esAdmin && modoSupervisionAdmin ? 'Canal General + Supervisión Institucional' : 'Canal General (Todos los Usuarios)', usuario: 'todos', rol: 'institucional' }
    : (listaUsuarios.find(u => u.usuario.toLowerCase() === contactoActivoChat.toLowerCase()) || { nombres: contactoActivoChat, usuario: contactoActivoChat, rol: 'usuario' });

  // Cálculos dinámicos para las barras visuales del panel SEO
  const totalBusquedasKeywords = keywordsRegistradas.reduce((acc, k) => acc + Number(k.busquedasSitio || 0), 0);
  const maxBusquedasKeyword = Math.max(...keywordsRegistradas.map(k => Number(k.busquedasSitio || 0)), 1);
  const eventosGTMFiltrados = eventosGA4.filter(ev => {
    if (filtroEventoGTM === 'todos') return true;
    return (ev.evento || '').toLowerCase().includes(filtroEventoGTM.toLowerCase());
  });

  // =========================================================================
  // VISTA 1: TIENDA VIRTUAL PÚBLICA (CON ACABADO EJECUTIVO Y FICHA REAL GBP)
  // =========================================================================
  if (!sesionIniciada) {
    const cursosActivosTienda = cursosCatalogo.filter(c => c.estado !== 'inactivo');
    const categoriasTienda = ['Todos', ...new Set(cursosActivosTienda.map(c => c.categoria))];
    const cursosTiendaFiltrados = cursosActivosTienda.filter(c => {
      const matchCat = catTiendaActiva === 'Todos' || c.categoria === catTiendaActiva;
      const matchTxt = c.titulo.toLowerCase().includes(busquedaTienda.toLowerCase()) || c.descripcion.toLowerCase().includes(busquedaTienda.toLowerCase());
      return matchCat && matchTxt;
    });

    return (
      <div style={{ minHeight: '100vh', background: 'radial-gradient(circle at top, #172554 0%, #0f172a 45%, #020617 100%)', color: '#f8fafc', fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>
        <header className="psm-public-header">
          <div className="psm-public-brand">
            <span style={{ background: 'linear-gradient(135deg, #2563eb, #38bdf8)', color: '#fff', fontWeight: '900', padding: '6px 10px', borderRadius: '8px', fontSize: '14px', flexShrink: 0 }}>PSM</span>
            <div style={{ minWidth: 0 }}>
              <h1>Aula Virtual Pórtico San Marcos</h1>
              <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block' }}>Especialización en Ingeniería Mecatrónica & Automatización</span>
            </div>
          </div>
          <div className="psm-public-actions">
            <button onClick={() => setCarritoAbierto(true)} style={{ background: '#1e293b', color: '#fff', border: '1px solid #334155', padding: '9px 15px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              🛒 Mi Carrito {carrito.length > 0 && <span style={{ background: '#ef4444', marginLeft: '4px', padding: '2px 8px', borderRadius: '999px', fontSize: '11px' }}>{carrito.length}</span>}
            </button>
            <button onClick={() => setMostrarModalLogin(true)} style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              🔐 Ingresar al Aula
            </button>
          </div>
        </header>

        <section className="psm-public-hero">
          <span style={{ display: 'inline-block', background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#38bdf8', padding: '5px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: 'bold', marginBottom: '12px' }}>
            FORMACIÓN HÍBRIDA ACREDITADA • VIRTUAL & LABORATORIOS EN SAN MIGUEL
          </span>
          <h2 style={{ fontSize: 'clamp(24px, 4vw, 38px)', color: '#fff', margin: '0 0 12px 0', fontWeight: '800', letterSpacing: '-0.5px', lineHeight: '1.2' }}>Catálogo de Cursos de Ingeniería Mecatrónica</h2>
          <p style={{ color: '#cbd5e1', fontSize: '15px', lineHeight: '1.6', margin: '0 0 24px 0' }}>
            Explora el temario oficial, visualiza una clase demostrativa de cada especialidad y agrega los cursos de tu interés al carrito para coordinar tu matrícula directamente por WhatsApp.
          </p>
          <input
            type="text"
            placeholder="🔍 Buscar curso de Robótica, PLC, CAD, Python, PCB..."
            value={busquedaTienda}
            onChange={(e) => {
              setBusquedaTienda(e.target.value);
              if (e.target.value.length >= 3) {
                registrarEventoGA4('search', { search_term: e.target.value });
                registrarPalabraClaveBuscada(e.target.value);
              }
            }}
            style={{ width: '100%', maxWidth: '540px', padding: '14px 20px', borderRadius: '99px', background: 'rgba(30, 41, 59, 0.9)', color: '#fff', border: '1px solid #475569', outline: 'none', boxSizing: 'border-box', boxShadow: '0 10px 25px rgba(0,0,0,0.25)', fontSize: '14px' }}
          />
        </section>

        <div className="psm-category-strip">
          {categoriasTienda.map(cat => (
            <button
              key={cat}
              onClick={() => {
                setCatTiendaActiva(cat);
                registrarEventoGA4('select_content', { categoria: `Filtro Categoría: ${cat}` });
              }}
              style={{ padding: '8px 16px', borderRadius: '99px', background: catTiendaActiva === cat ? 'linear-gradient(135deg, #2563eb, #38bdf8)' : '#1e293b', color: '#fff', border: '1px solid #334155', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', transition: '0.2s' }}
            >
              {cat}
            </button>
          ))}
        </div>

        <main style={{ maxWidth: '100%', width: '100%', boxSizing: 'border-box', margin: 0, padding: '0 clamp(16px, 2.4vw, 40px) 60px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(295px, 100%), 1fr))', gap: '24px', flex: 1 }}>
          {cursosTiendaFiltrados.length === 0 ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '48px 24px', background: 'rgba(30, 41, 59, 0.65)', border: '1px solid #334155', borderRadius: '16px' }}>
              <h3 style={{ color: '#fff', margin: '0 0 8px 0', fontSize: '18px' }}>No encontramos cursos con ese filtro</h3>
              <p style={{ color: '#94a3b8', fontSize: '14px', margin: '0 0 18px 0' }}>
                Prueba con otra palabra clave o vuelve a ver todas las especialidades disponibles.
              </p>
              <button
                type="button"
                onClick={() => { setBusquedaTienda(''); setCatTiendaActiva('Todos'); }}
                style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
              >
                Mostrar todos los cursos
              </button>
            </div>
          ) : (
            cursosTiendaFiltrados.map(curso => (
              <article key={curso.id} style={{ background: 'linear-gradient(180deg, #1e293b 0%, #111827 100%)', border: '1px solid #334155', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 14px 30px rgba(0,0,0,0.35)' }}>
                <div style={{ position: 'relative', height: '188px', background: '#0f172a' }}>
                  <img
                    src={curso.imagen_url}
                    alt={curso.titulo}
                    onError={(e) => {
                      if (e.currentTarget.src !== DEFAULT_CURSO_IMG) e.currentTarget.src = DEFAULT_CURSO_IMG;
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span style={{ position: 'absolute', top: '12px', left: '12px', background: 'rgba(15,23,42,0.92)', color: '#38bdf8', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: '1px solid rgba(56,189,248,0.3)' }}>{curso.categoria}</span>
                  <span style={{ position: 'absolute', top: '12px', right: '12px', background: curso.tipo === 'Presencial' ? '#059669' : '#2563eb', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold' }}>{curso.tipo || 'Virtual'}</span>
                </div>
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <h3 style={{ margin: '0 0 8px 0', color: '#fff', fontSize: '17px', lineHeight: '1.35' }}>{curso.titulo}</h3>
                  <p style={{ color: '#94a3b8', fontSize: '13px', flex: 1, lineHeight: '1.55' }}>{curso.descripcion}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #334155', paddingTop: '12px', marginBottom: '14px' }}>
                    <span style={{ fontSize: '12px', color: '#cbd5e1' }}>⏱ {curso.duracion || '5 Semanas'}</span>
                    <strong style={{ fontSize: '21px', color: '#34d399' }}>S/ {Number(curso.precio).toFixed(2)}</strong>
                  </div>
                  <div className="psm-card-actions-public" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <button
                      onClick={() => {
                        setCursoDemoModal(curso);
                        registrarEventoGA4('view_item', { item_id: curso.id, item_name: curso.titulo });
                      }}
                      style={{ background: '#0f172a', color: '#fff', border: '1px solid #475569', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                    >
                      🎬 Demo y Temario
                    </button>
                    <button onClick={() => estaEnCarrito(curso.id) ? setCarritoAbierto(true) : agregarAlCarrito(curso)} style={{ background: estaEnCarrito(curso.id) ? '#059669' : '#2563eb', color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>
                      {estaEnCarrito(curso.id) ? '✓ En el Carrito' : '+ Agregar'}
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </main>

        {/* --- INICIO SECCIÓN LIBROS DE EJEMPLO SEGÚN SÍLABO (AÑADIDO SIN BORRAR LO ANTERIOR) --- */}
        <section style={{ maxWidth: '100%', width: '100%', boxSizing: 'border-box', margin: 0, padding: '32px clamp(16px, 2.4vw, 40px) 60px', borderTop: '1px solid rgba(56, 189, 248, 0.2)' }}>
          <div style={{ marginBottom: '24px', textAlign: 'center' }}>
            <span style={{ display: 'inline-block', background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#38bdf8', padding: '4px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: 'bold', marginBottom: '8px' }}>
              BIBLIOTECA DIGITAL INTERACTIVA • VISOR FLIPBOOK 3D
            </span>
            <h2 style={{ fontSize: 'clamp(22px, 3vw, 30px)', color: '#fff', margin: '0 0 8px 0', fontWeight: '800' }}>
              Recursos y Libros del Sílabo
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>
              Material bibliográfico de consulta directa propuesto en los sílabos de nuestra área de Ingeniería Mecatrónica.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(285px, 100%), 1fr))', gap: '24px' }}>
            {ejemplosLibrosSilabo.map((libro) => (
              <div
                key={libro.id}
                style={{ background: 'linear-gradient(180deg, #1e293b 0%, #111827 100%)', border: '1px solid #334155', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 14px 30px rgba(0,0,0,0.35)' }}
              >
                <div style={{ position: 'relative', height: '215px', overflow: 'hidden', background: '#0f172a' }}>
                  <img
                    src={libro.portada}
                    alt={`Portada de ${libro.titulo}`}
                    onError={(e) => {
                      if (e.currentTarget.src !== DEFAULT_LIBRO_PORTADA) e.currentTarget.src = DEFAULT_LIBRO_PORTADA;
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span style={{ position: 'absolute', top: '12px', left: '12px', background: 'rgba(15,23,42,0.92)', color: '#38bdf8', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: '1px solid rgba(56,189,248,0.3)' }}>
                    {libro.modulo}
                  </span>
                </div>
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <h3 style={{ margin: '0 0 6px 0', color: '#fff', fontSize: '17px', lineHeight: '1.35' }}>
                    {libro.titulo}
                  </h3>
                  <span style={{ fontSize: '12px', color: '#38bdf8', fontWeight: 'bold', marginBottom: '10px' }}>
                    Autor: {libro.autor}
                  </span>
                  <p style={{ color: '#94a3b8', fontSize: '13px', flex: 1, lineHeight: '1.55', margin: '0 0 16px 0' }}>
                    {libro.descripcion}
                  </p>
                  <button
                    onClick={() => abrirLibroConEnlaceTemporal(libro)}
                    style={{ width: '100%', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', border: 'none', padding: '11px 16px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)' }}
                  >
                    📖 Abrir Libro en Flipbook 3D
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
        {/* --- FIN SECCIÓN LIBROS DE EJEMPLO SEGÚN SÍLABO --- */}

        {/* PIE DE PÁGINA PÚBLICO CON VISOR INTEGRADO DE SITEMAP Y ROBOTS */}
        <footer style={{ background: '#091326', borderTop: '1px solid #1e293b', padding: '36px clamp(16px, 2.4vw, 40px)', color: '#94a3b8', fontSize: '13px', width: '100%', boxSizing: 'border-box' }}>
          <div style={{ maxWidth: '100%', width: '100%', margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '28px' }}>
            <div>
              <h4 style={{ color: '#38bdf8', margin: '0 0 8px 0', fontSize: '16px' }}>{GBP_DATOS_REALES.nombre}</h4>
              <p style={{ margin: '0 0 10px 0', lineHeight: '1.6' }}>
                {GBP_DATOS_REALES.categoria} en Ingeniería Mecatrónica, Robótica Industrial, Sistemas Embebidos y Automatización con PLCs.
              </p>
              <span style={{ display: 'inline-block', background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.3)', padding: '4px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 'bold' }}>
                📍 Google Business Profile: {GBP_DATOS_REALES.nombre}
              </span>
            </div>

            <div>
              <h4 style={{ color: '#f8fafc', margin: '0 0 8px 0', fontSize: '14px' }}>📍 Ubicación Oficial (Google Business Profile)</h4>
              <p style={{ margin: '0 0 6px 0' }}><strong>Dirección:</strong> {GBP_DATOS_REALES.direccion}</p>
              <p style={{ margin: '0 0 6px 0' }}><strong>Horario:</strong> {GBP_DATOS_REALES.horario}</p>
              <p style={{ margin: 0 }}><strong>Teléfono / WhatsApp:</strong> {GBP_DATOS_REALES.telefono}</p>
            </div>

            <div>
              <h4 style={{ color: '#f8fafc', margin: '0 0 8px 0', fontSize: '14px' }}>🔎 Indexación Google Search Console & GTM</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-start' }}>
                <button type="button" onClick={() => setModalArchivoTecnico('sitemap')} style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', padding: 0, fontSize: '13px', fontWeight: 'bold' }}>
                  🗺️ Ver Sitemap XML Oficial (/sitemap.xml)
                </button>
                <button type="button" onClick={() => setModalArchivoTecnico('robots')} style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', padding: 0, fontSize: '13px', fontWeight: 'bold' }}>
                  🤖 Ver Directivas de Rastreo (/robots.txt)
                </button>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(GBP_DATOS_REALES.direccion)}`} target="_blank" rel="noreferrer" style={{ color: '#34d399', textDecoration: 'none', fontWeight: 'bold' }}>
                  📍 Ver ubicación en Google Maps (San Miguel) ↗
                </a>
              </div>
            </div>
          </div>
        </footer>

        {/* MODAL DEL VIDEO DEMO Y SÍLABO COMPLETO */}
        {cursoDemoModal && (
          <div onClick={() => setCursoDemoModal(null)} className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 200, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div onClick={e => e.stopPropagation()} className="psm-modal-card" style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '14px', maxWidth: '680px', width: '100%', padding: '22px', position: 'relative' }}>
              <button onClick={() => setCursoDemoModal(null)} style={{ position: 'absolute', top: '16px', right: '16px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontWeight: 'bold' }}>Cerrar ✕</button>
              <span style={{ color: '#38bdf8', fontSize: '12px', fontWeight: 'bold' }}>{cursoDemoModal.categoria} • {cursoDemoModal.tipo || 'Virtual'}</span>
              <h2 style={{ color: '#fff', margin: '4px 0 10px 0', fontSize: 'clamp(17px, 3vw, 20px)', paddingRight: '85px' }}>{cursoDemoModal.titulo}</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px', fontSize: '12px', color: '#cbd5e1' }}>
                <span style={{ background: '#0f172a', padding: '4px 10px', borderRadius: '6px', border: '1px solid #334155' }}>👨‍🏫 {cursoDemoModal.instructor || 'Staff Académico'}</span>
                <span style={{ background: '#0f172a', padding: '4px 10px', borderRadius: '6px', border: '1px solid #334155' }}>🕒 {cursoDemoModal.horario || 'Por definir'}</span>
                <span style={{ background: '#0f172a', padding: '4px 10px', borderRadius: '6px', border: '1px solid #334155' }}>⏱ {cursoDemoModal.duracion || '5 Semanas'}</span>
              </div>
              <iframe src={cursoDemoModal.video_demo_url} title={`Demo de ${cursoDemoModal.titulo}`} className="psm-demo-iframe" allowFullScreen />
              <h4 style={{ color: '#38bdf8', margin: '0 0 10px 0', fontSize: '15px' }}>📋 Sílabo y Temario del Curso:</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(Array.isArray(cursoDemoModal.temario) ? cursoDemoModal.temario : []).map((mod, i) => (
                  <li key={i} style={{ background: '#0f172a', padding: '10px 14px', borderRadius: '8px', borderLeft: '4px solid #2563eb', fontSize: '13px', color: '#e2e8f0' }}>{mod}</li>
                ))}
              </ul>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #334155', paddingTop: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <span style={{ fontSize: '12px', color: '#94a3b8', display: 'block' }}>Inversión del curso:</span>
                  <strong style={{ fontSize: '24px', color: '#34d399' }}>S/ {Number(cursoDemoModal.precio).toFixed(2)}</strong>
                </div>
                <button
                  onClick={() => {
                    if (estaEnCarrito(cursoDemoModal.id)) {
                      setCursoDemoModal(null);
                      setCarritoAbierto(true);
                    } else {
                      agregarAlCarrito(cursoDemoModal);
                      setCursoDemoModal(null);
                    }
                  }}
                  style={{ background: estaEnCarrito(cursoDemoModal.id) ? '#059669' : '#2563eb', color: '#fff', border: 'none', padding: '12px 22px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
                >
                  {estaEnCarrito(cursoDemoModal.id) ? '✓ Ver en mi Carrito' : '🛒 Seleccionar Curso'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CARRITO LATERAL */}
        {carritoAbierto && (
          <div onClick={() => setCarritoAbierto(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 250, display: 'flex', justifyContent: 'flex-end' }}>
            <aside onClick={e => e.stopPropagation()} className="psm-cart-drawer">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '14px' }}>
                <h3 style={{ color: '#fff', margin: 0, fontSize: '18px' }}>🛒 Cursos Seleccionados ({carrito.length})</h3>
                <button onClick={() => setCarritoAbierto(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer' }}>✕</button>
              </div>
              {carrito.length === 0 ? (
                <div style={{ margin: 'auto 0', textAlign: 'center', color: '#94a3b8' }}>
                  <p style={{ fontSize: '15px' }}>Tu carrito está vacío.</p>
                  <span style={{ fontSize: '13px' }}>Agrega los cursos que te interesen para consultar tu matrícula por WhatsApp.</span>
                </div>
              ) : (
                <>
                  <div style={{ flex: 1, overflowY: 'auto', margin: '16px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {carrito.map(item => (
                      <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#0f172a', padding: '10px', borderRadius: '8px' }}>
                        <img
                          src={item.imagen_url}
                          alt={item.titulo}
                          onError={(e) => {
                            if (e.currentTarget.src !== DEFAULT_CURSO_IMG) e.currentTarget.src = DEFAULT_CURSO_IMG;
                          }}
                          style={{ width: '55px', height: '42px', objectFit: 'cover', borderRadius: '6px' }}
                        />
                        <div style={{ flex: 1 }}>
                          <h4 style={{ color: '#fff', margin: '0 0 4px 0', fontSize: '13px' }}>{item.titulo}</h4>
                          <span style={{ color: '#34d399', fontSize: '13px', fontWeight: 'bold' }}>S/ {Number(item.precio).toFixed(2)}</span>
                        </div>
                        <button onClick={() => quitarDelCarrito(item.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '16px' }}>🗑️</button>
                      </div>
                    ))}
                  </div>
                  <div style={{ borderTop: '1px solid #334155', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <input type="text" placeholder="Tu Nombre Completo (opcional)" value={nombreInteresado} onChange={e => setNombreInteresado(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid #475569', boxSizing: 'border-box' }} />
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#cbd5e1', cursor: 'pointer' }}>
                      <input type="checkbox" checked={aceptaDatosCarrito} onChange={e => setAceptaDatosCarrito(e.target.checked)} style={{ marginTop: '2px' }} />
                      <span>Acepto la <button type="button" onClick={() => setModalPrivacidadAbierto(true)} style={{ background: 'none', border: 'none', color: '#38bdf8', textDecoration: 'underline', padding: 0, cursor: 'pointer', fontSize: '12px' }}>Política de Privacidad</button>.</span>
                    </label>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '16px' }}>
                      <span style={{ color: '#cbd5e1' }}>Total Estimado:</span>
                      <strong style={{ color: '#34d399', fontSize: '20px' }}>S/ {totalCarrito.toFixed(2)}</strong>
                    </div>
                    <button onClick={enviarPedidoWhatsApp} disabled={procesandoOrdenServidor} style={{ width: '100%', background: '#25D366', color: '#ffffff', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: '800', fontSize: '15px', cursor: 'pointer' }}>
                      {procesandoOrdenServidor ? 'Procesando pedido...' : 'Coordinar por WhatsApp'}
                    </button>
                  </div>
                </>
              )}
            </aside>
          </div>
        )}

        {/* MODAL DE LOGIN */}
        {mostrarModalLogin && (
          <div onClick={() => setMostrarModalLogin(false)} className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(8px)', zIndex: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div onClick={e => e.stopPropagation()} className="psm-modal-card" style={{ background: '#1e293b', border: '1px solid #334155', padding: '34px 26px', borderRadius: '16px', width: '100%', maxWidth: '420px', position: 'relative', boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}>
              <button onClick={() => setMostrarModalLogin(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#94a3b8' }}>✕</button>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <h2 style={{ color: '#f8fafc', margin: '0 0 8px 0', fontSize: '24px', fontWeight: '800' }}>Pórtico San Marcos</h2>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>Acceso exclusivo para estudiantes, docentes y administración.</p>
              </div>
              <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <input type="text" placeholder="Usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)} disabled={tiempoBloqueo > 0} required style={{ width: '100%', padding: '13px', borderRadius: '8px', border: '1px solid #475569', background: '#0f172a', color: '#fff', fontSize: '15px', boxSizing: 'border-box' }} />
                <div style={{ position: 'relative' }}>
                  <input type={mostrarPassword ? 'text' : 'password'} placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} disabled={tiempoBloqueo > 0} required style={{ width: '100%', padding: '13px 40px 13px 13px', borderRadius: '8px', border: '1px solid #475569', background: '#0f172a', color: '#fff', fontSize: '15px', boxSizing: 'border-box' }} />
                  <button type="button" onClick={() => setMostrarPassword(!mostrarPassword)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '14px' }}>{mostrarPassword ? '🙈' : '👁️'}</button>
                </div>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#cbd5e1', cursor: 'pointer' }}>
                  <input type="checkbox" checked={aceptaDatosLogin} onChange={(e) => setAceptaDatosLogin(e.target.checked)} style={{ marginTop: '2px' }} />
                  <span>Acepto la <button type="button" onClick={() => setModalPrivacidadAbierto(true)} style={{ background: 'none', border: 'none', color: '#38bdf8', textDecoration: 'underline', padding: 0, cursor: 'pointer', fontSize: '12px' }}>Política de Privacidad</button>.</span>
                </label>
                {mensaje && <div style={{ color: mensaje.includes('exitoso') || mensaje.includes('Verificando') ? '#38bdf8' : '#ef4444', fontSize: '13px', textAlign: 'center', fontWeight: 'bold', background: 'rgba(0,0,0,0.25)', padding: '10px', borderRadius: '6px' }}>{mensaje}</div>}
                <button type="submit" disabled={tiempoBloqueo > 0} style={{ width: '100%', padding: '14px', background: tiempoBloqueo > 0 ? '#475569' : '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '15px', cursor: tiempoBloqueo > 0 ? 'not-allowed' : 'pointer', marginTop: '4px' }}>
                  {tiempoBloqueo > 0 ? `Bloqueado (${tiempoBloqueo}s)` : 'Ingresar al Aula Virtual'}
                </button>
              </form>
            </div>
          </div>
        )}
        {libroSeleccionado && (
          <PdfFlipbook
            pdfUrl={typeof libroSeleccionado === 'string' ? libroSeleccionado : libroSeleccionado.pdfUrl}
            pdfData={typeof libroSeleccionado === 'object' ? libroSeleccionado.pdfData : null}
            tituloLibro={typeof libroSeleccionado === 'object' ? libroSeleccionado.titulo : ''}
            alCerrar={() => setLibroSeleccionado(null)}
          />
        )}
        {renderModalPrivacidad()}
        {renderModalArchivoTecnico()}
        {renderToastAviso()}
      </div>
    );
  }

  // =========================================================================
  // VISTA 2: INTERIOR DEL AULA VIRTUAL (DISEÑO EJECUTIVO DE PRESENTACIÓN)
  // =========================================================================
  return (
    <div style={{ minHeight: '100vh', width: '100%', backgroundColor: '#f1f5f9', display: 'flex', flexDirection: 'column', scrollBehavior: 'smooth' }}>
      
      {/* ESTILOS RESPONSIVOS Y ACABADO VISUAL EJECUTIVO */}
      <style>{`
        .psm-navbar {
          width: 100%;
          background: linear-gradient(90deg, #061539 0%, #091e42 60%, #0f172a 100%);
          color: #fff;
          padding: 14px clamp(16px, 2.4vw, 40px);
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 8px 24px rgba(6, 21, 57, 0.25);
          border-bottom: 1px solid rgba(56, 189, 248, 0.18);
          position: sticky;
          top: 0;
          z-index: 1000;
          box-sizing: border-box;
          gap: 16px;
        }
        .psm-brand-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-shrink: 0;
        }
        .psm-nav-links {
          display: flex;
          gap: 14px;
          align-items: center;
          justify-content: flex-end;
          flex-wrap: nowrap;
        }
        .psm-nav-links button {
          white-space: nowrap;
          transition: all 0.2s ease;
        }
        .psm-nav-links button:hover {
          color: #38bdf8 !important;
          transform: translateY(-1px);
        }
        .psm-hamburger {
          display: none;
          background: #1e293b;
          color: #38bdf8;
          border: 1px solid #334155;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 15px;
          font-weight: bold;
          cursor: pointer;
        }
        /* BANNER PRINCIPAL A PANTALLA COMPLETA (EDGE-TO-EDGE) EN PC Y MÓVIL */
        .psm-hero-wrapper {
          position: relative;
          width: 100%;
          background: linear-gradient(125deg, #061539 0%, #0d2b6b 52%, #1d4ed8 100%);
          border-radius: 0;
          padding: clamp(36px, 4.8vw, 68px) clamp(24px, 4.5vw, 76px) 72px;
          min-height: clamp(390px, 48vh, 520px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: clamp(24px, 4vw, 64px);
          color: #ffffff;
          box-shadow: 0 14px 36px rgba(9, 30, 66, 0.22);
          border: none;
          border-bottom: 1px solid rgba(56, 189, 248, 0.28);
          overflow: hidden;
          box-sizing: border-box;
        }
        .psm-hero-text {
          flex: 1.1;
          z-index: 2;
        }
        .psm-hero-title {
          font-size: clamp(30px, 3.6vw, 52px);
          line-height: 1.15;
          margin: 16px 0 20px 0;
          font-weight: 800;
          color: #ffffff;
        }
        .psm-hero-image-box {
          flex: 1;
          display: flex;
          justify-content: flex-end;
          z-index: 2;
        }
        .psm-hero-image-box img {
          width: 100%;
          max-width: 680px;
          height: clamp(270px, 26vw, 390px);
          object-fit: cover;
          border-radius: 16px;
          box-shadow: 0 18px 40px rgba(0,0,0,0.45);
          border: 2px solid rgba(255,255,255,0.2);
        }
        .psm-hero-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          z-index: 5;
          width: 42px;
          height: 56px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(15, 23, 42, 0.45);
          color: #ffffff;
          font-size: 24px;
          font-weight: bold;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(6px);
          transition: background 0.2s ease, transform 0.2s ease;
        }
        .psm-hero-arrow:hover {
          background: rgba(56, 189, 248, 0.35);
          transform: translateY(-50%) scale(1.05);
        }
        .psm-hero-arrow.prev {
          left: 14px;
        }
        .psm-hero-arrow.next {
          right: 14px;
        }
        .psm-hero-dots {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 12px;
          z-index: 5;
          background: rgba(15, 23, 42, 0.55);
          padding: 7px 16px;
          border-radius: 999px;
          backdrop-filter: blur(6px);
          border: 1px solid rgba(255,255,255,0.12);
        }
        .psm-hero-dot {
          width: 12px;
          height: 12px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          transition: all 0.25s ease;
          padding: 0;
        }
        /* CHAT OSCURO UNIFICADO PARA PC Y CELULAR */
        .psm-chat-grid {
          display: grid;
          grid-template-columns: 330px 1fr;
          background: #0b1120;
          border-radius: 16px;
          border: 1px solid #1e293b;
          overflow: hidden;
          box-shadow: 0 18px 40px rgba(2, 6, 23, 0.45);
          min-height: 580px;
        }
        .psm-chat-sidebar {
          background: #0f172a;
          color: #f8fafc;
          display: flex;
          flex-direction: column;
          border-right: 1px solid #1e293b;
          height: 580px;
        }
        .psm-chat-main {
          display: flex;
          flex-direction: column;
          background: #111827;
          color: #f8fafc;
          height: 580px;
        }
        /* TARJETAS KPI INTERACTIVAS DEL PANEL SEO EJECUTIVO */
        .psm-seo-kpi-card {
          background: linear-gradient(160deg, #161f33 0%, #0f172a 100%);
          border: 1px solid #334155;
          border-radius: 16px;
          padding: 20px;
          cursor: pointer;
          transition: all 0.25s ease;
          position: relative;
          overflow: hidden;
        }
        .psm-seo-kpi-card:hover {
          transform: translateY(-4px);
          border-color: #38bdf8;
          box-shadow: 0 14px 28px rgba(56, 189, 248, 0.16);
        }
        .psm-seo-kpi-card.activa {
          background: linear-gradient(135deg, #1e293b 0%, #091326 100%);
          border: 1.5px solid #38bdf8;
          box-shadow: 0 0 24px rgba(56, 189, 248, 0.25);
        }
        @keyframes psmPulseGreen {
          0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7); }
          70% { box-shadow: 0 0 0 8px rgba(52, 211, 153, 0); }
          100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
        }
        .psm-live-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #34d399;
          display: inline-block;
          animation: psmPulseGreen 1.8s infinite;
        }
        /* OPTIMIZACIÓN PARA LAPTOPS COMPACTAS, TABLETS Y CELULARES */
        @media (max-width: 1320px) {
          .psm-navbar {
            padding: 12px 18px;
            gap: 10px;
          }
          .psm-nav-links {
            gap: 10px;
          }
        }
        @media (max-width: 1160px) {
          .psm-navbar {
            padding: 12px 16px;
            flex-direction: column;
            align-items: stretch;
            gap: 0;
          }
          .psm-brand-row {
            width: 100%;
            gap: 10px;
          }
          .psm-hamburger {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            flex-shrink: 0;
          }
          .psm-nav-links {
            display: none;
            width: 100%;
            flex-direction: column;
            align-items: stretch;
            gap: 8px;
            margin-top: 12px;
            padding-top: 12px;
            border-top: 1px solid #1e293b;
            max-height: 75dvh;
            overflow-y: auto;
          }
          .psm-nav-links.abierto {
            display: flex;
          }
          .psm-nav-links button {
            text-align: left;
            padding: 10px 12px !important;
            border-radius: 8px;
            background: rgba(255,255,255,0.05) !important;
          }
          .psm-user-box {
            margin-left: 0 !important;
            padding-left: 0 !important;
            border-left: none !important;
            justify-content: space-between;
            background: #0f172a;
            padding: 10px 14px !important;
            border-radius: 8px;
            flex-wrap: wrap;
            gap: 10px !important;
          }
        }
        @media (max-width: 1020px) {
          .psm-hero-wrapper {
            flex-direction: column;
            padding: 28px 22px 58px 22px;
            min-height: auto;
            text-align: center;
            gap: 22px;
            border-radius: 0;
          }
          .psm-hero-arrow {
            display: none;
          }
          .psm-hero-title {
            font-size: clamp(22px, 4.5vw, 32px);
            margin: 12px 0;
          }
          .psm-hero-stats {
            margin: 12px auto 0 auto !important;
          }
          .psm-hero-image-box {
            width: 100%;
            justify-content: center;
          }
          .psm-hero-image-box img {
            height: 245px;
            max-width: 620px;
          }
          .psm-chat-grid {
            grid-template-columns: 1fr;
            min-height: auto;
          }
          .psm-chat-sidebar {
            height: 230px;
            border-right: none;
            border-bottom: 1px solid #1e293b;
          }
          .psm-chat-main {
            height: 440px;
          }
        }
        @media (max-width: 640px) {
          .psm-navbar {
            padding: 10px 12px;
          }
          .psm-brand-row h2 {
            font-size: 15px !important;
          }
          .psm-hamburger {
            padding: 7px 10px;
            font-size: 13px;
          }
          .psm-hero-wrapper {
            padding: 22px 16px 54px 16px;
            gap: 16px;
          }
          .psm-hero-image-box img {
            height: 185px;
            max-width: 100%;
          }
          .psm-chat-sidebar {
            height: 210px;
          }
          .psm-chat-main {
            height: 410px;
          }
        }
      `}</style>

      {/* NAVBAR SUPERIOR INTERNO (ALINEADO EN 1 SOLA FILA EN PC Y DESPLEGABLE EN CELULAR) */}
      <header className="psm-navbar">
        <div className="psm-brand-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ background: 'linear-gradient(135deg, #2563eb, #38bdf8)', color: '#fff', fontWeight: '900', padding: '5px 9px', borderRadius: '8px', fontSize: '13px' }}>PSM</span>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', color: '#38bdf8', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Pórtico San Marcos</h2>
              <span style={{ fontSize: '11px', color: '#94a3b8', whiteSpace: 'nowrap', display: 'block' }}>Aula Virtual y Biblioteca 3D</span>
            </div>
          </div>

          <button className="psm-hamburger" onClick={() => setMenuMovilAbierto(!menuMovilAbierto)}>
            {menuMovilAbierto ? '✕ Cerrar' : '☰ Menú'}
          </button>
        </div>

        <nav className={`psm-nav-links ${menuMovilAbierto ? 'abierto' : ''}`}>
          <button onClick={() => irASeccion(seccionInicioRef)} style={{ background: 'none', border: 'none', color: '#cbd5e1', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>Inicio</button>
          {esAlumno && (
            <button onClick={() => irASeccion(seccionPerfilRef)} style={{ background: 'none', border: 'none', color: '#38bdf8', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>Mi Perfil y Cursos</button>
          )}
          <button onClick={() => irASeccion(seccionCursosRef)} style={{ background: 'none', border: 'none', color: '#cbd5e1', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>
            {puedeGestionarCursos ? 'Administrar Cursos' : 'Catálogo'}
          </button>
          {esAlumno && (
            <button onClick={() => irASeccion(seccionDocentesRef)} style={{ background: 'none', border: 'none', color: '#cbd5e1', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>Docentes</button>
          )}
          <button onClick={() => irASeccion(seccionBibliotecaRef)} style={{ background: 'none', border: 'none', color: '#cbd5e1', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>Biblioteca 3D</button>
          <button onClick={() => irASeccion(seccionMensajesRef)} style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10b981', padding: '6px 12px', borderRadius: '99px', color: '#34d399', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px', whiteSpace: 'nowrap' }}>
            💬 Chat en Vivo ({mensajesBD.length})
          </button>
          {esAdmin && (
            <>
              <button onClick={() => irASeccion(seccionSeoAnalyticsRef)} style={{ background: 'none', border: 'none', color: '#38bdf8', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>📈 SEO & Analytics</button>
              <button onClick={() => irASeccion(seccionSeguridadRef)} style={{ background: 'none', border: 'none', color: '#fbbf24', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>🛡️ Auditoría</button>
              <button onClick={() => irASeccion(seccionUsuariosRef)} style={{ background: 'none', border: 'none', color: '#cbd5e1', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>Usuarios</button>
            </>
          )}

          <div className="psm-user-box" style={{ display: 'flex', alignItems: 'center', gap: '14px', marginLeft: '6px', paddingLeft: '14px', borderLeft: '1px solid #1e293b', flexShrink: 0 }}>
            <div style={{ textAlign: 'right', lineHeight: '1.2' }}>
              <span style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#fff', whiteSpace: 'nowrap' }}>{usuarioLogueado}</span>
              <span style={{ fontSize: '10px', color: '#38bdf8', textTransform: 'uppercase', fontWeight: 'bold', whiteSpace: 'nowrap' }}>{rolUsuario}</span>
            </div>
            <button onClick={cerrarSesion} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', whiteSpace: 'nowrap' }}>
              Cerrar Sesión
            </button>
          </div>
        </nav>
      </header>

      <main style={{ flex: 1, padding: '0 0 42px 0', display: 'flex', flexDirection: 'column', gap: '36px', width: '100%' }}>
        
        {/* ========================================================================= */}
        {/* SECCIÓN 1: BANNER PRINCIPAL A PANTALLA COMPLETA CON CONTROLES             */}
        {/* ========================================================================= */}
        <div ref={seccionInicioRef} style={{ width: '100%', scrollMarginTop: '72px' }}>
          <div className="psm-hero-wrapper">
            <button
              type="button"
              className="psm-hero-arrow prev"
              aria-label="Banner anterior"
              onClick={() => setBannerActual((prev) => (prev - 1 + bannersHero.length) % bannersHero.length)}
            >
              ‹
            </button>

            <div className="psm-hero-text">
              <span style={{ display: 'inline-block', background: 'rgba(255,255,255,0.14)', color: '#38bdf8', padding: '7px 16px', borderRadius: '99px', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.4px' }}>
                {bannersHero[bannerActual].tag} ({rolUsuario.toUpperCase()})
              </span>
              <h1 className="psm-hero-title">
                {bannersHero[bannerActual].titulo}<br />
                <span style={{ color: '#38bdf8' }}>{bannersHero[bannerActual].subtitulo}</span>
              </h1>
              <div className="psm-hero-stats" style={{ marginTop: '20px', display: 'flex', gap: '20px', background: 'rgba(15, 23, 42, 0.45)', border: '1px solid rgba(255,255,255,0.15)', padding: '12px 22px', borderRadius: '12px', backdropFilter: 'blur(10px)', width: 'fit-content' }}>
                <div>
                  <strong style={{ fontSize: '22px', color: '#fff', display: 'block' }}>{bannersHero[bannerActual].statsNum}</strong>
                  <span style={{ fontSize: '12px', color: '#cbd5e1' }}>{bannersHero[bannerActual].statsTxt}</span>
                </div>
              </div>
            </div>

            <div className="psm-hero-image-box">
              <img
                src={bannersHero[bannerActual].img}
                alt={bannersHero[bannerActual].titulo}
                onError={(e) => {
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1000&auto=format&fit=crop';
                }}
              />
            </div>

            <button
              type="button"
              className="psm-hero-arrow next"
              aria-label="Banner siguiente"
              onClick={() => setBannerActual((prev) => (prev + 1) % bannersHero.length)}
            >
              ›
            </button>

            {/* BOLITAS INDICADORAS PARA CAMBIAR ENTRE LOS DISTINTOS TÍTULOS DEL BANNER */}
            <div className="psm-hero-dots">
              {bannersHero.map((b, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Ver banner ${idx + 1}`}
                  onClick={() => setBannerActual(idx)}
                  className="psm-hero-dot"
                  style={{
                    width: bannerActual === idx ? '30px' : '11px',
                    background: bannerActual === idx ? '#38bdf8' : 'rgba(255,255,255,0.45)',
                    boxShadow: bannerActual === idx ? '0 0 10px rgba(56, 189, 248, 0.8)' : 'none'
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* SECCIÓN PERFIL DEL ESTUDIANTE (SOLO ALUMNOS) */}
        {esAlumno && (
          <div ref={seccionPerfilRef} style={{ width: '100%', scrollMarginTop: '90px' }}>
            <div className="dashboard-container">
              <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '16px', padding: '24px', boxShadow: '0 8px 20px rgba(15, 23, 42, 0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' }}>
                  <h2 style={{ fontSize: '20px', color: '#0f172a', margin: 0, fontWeight: 'bold' }}>🎓 MI PERFIL DE ESTUDIANTE: CURSOS MATRICULADOS</h2>
                </div>
                {misCursosMatriculados.length === 0 ? (
                  <p style={{ color: '#64748b', fontSize: '14px' }}>Aún no tienes cursos asignados en tu ficha de matrícula. Comunícate con el Administrador por el Chat en Vivo.</p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(265px, 100%), 1fr))', gap: '16px' }}>
                    {misCursosMatriculados.map(curso => (
                      <div key={curso.id} style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderLeft: '5px solid #2563eb', borderRadius: '10px', padding: '16px' }}>
                        <span style={{ fontSize: '11px', color: '#2563eb', fontWeight: 'bold' }}>{curso.categoria} • {curso.tipo || 'Virtual'}</span>
                        <h4 style={{ margin: '6px 0 8px 0', fontSize: '16px', color: '#0f172a' }}>{curso.titulo}</h4>
                        <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#334155' }}><strong>Docente:</strong> {curso.instructor}</p>
                        <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#334155' }}><strong>Horario:</strong> {curso.horario}</p>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                          {(curso.tipo || 'Virtual') === 'Virtual' ? (
                            <>
                              <button className="card-action-btn" style={{ flex: 1, padding: '8px', fontSize: '12px' }} onClick={() => solicitarAccesoCursoPrivado(curso, 'grabacion')}>Ver Grabación</button>
                              <button className="card-action-btn" style={{ flex: 1, backgroundColor: '#10b981', padding: '8px', fontSize: '12px' }} onClick={() => solicitarAccesoCursoPrivado(curso, 'zoom')}>Ir a Zoom</button>
                            </>
                          ) : (
                            <button className="card-action-btn" onClick={() => solicitarAccesoCursoPrivado(curso, 'sede')} style={{ backgroundColor: '#059669', width: '100%', padding: '8px', fontSize: '12px' }}>Ver Sede Física</button>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                          <button onClick={() => abrirEvaluacionSegura(curso)} style={{ flex: 1, background: '#1e293b', color: '#38bdf8', border: 'none', padding: '7px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>
                            📝 Evaluación
                          </button>
                          <button onClick={() => { setModalSubirArchivoCurso(curso); setEstadoValidacionArchivo(null); }} style={{ flex: 1, background: '#e2e8f0', color: '#0f172a', border: 'none', padding: '7px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>
                            📎 Subir Archivo
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SECCIÓN 2: CATÁLOGO DE CURSOS Y ADMINISTRACIÓN */}
        <div ref={seccionCursosRef} style={{ width: '100%', scrollMarginTop: '90px' }}>
          <div className="dashboard-container">
            <div style={{ marginBottom: '20px', borderBottom: '2px solid #cbd5e1', paddingBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ fontSize: '22px', color: '#0f172a', margin: 0, fontWeight: '800' }}>{puedeGestionarCursos ? 'ADMINISTRACIÓN DE CURSOS' : 'MIS CLASES & LABORATORIOS'}</h2>
              {puedeGestionarCursos && (
                <button onClick={() => { setErrorCursoForm(''); setModalNuevoCurso(true); }} style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)' }}>
                  + Añadir Nuevo Curso
                </button>
              )}
            </div>

            {notificacionCatalogo && (
              <div role="status" style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: '10px', background: '#dcfce7', color: '#166534', border: '1px solid #86efac', fontWeight: 'bold', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{notificacionCatalogo}</span>
                <button type="button" onClick={() => setNotificacionCatalogo('')} aria-label="Cerrar aviso" style={{ background: 'none', border: 'none', color: '#166534', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
              </div>
            )}

            {/* BARRA DE FILTROS VIRTUAL / PRESENCIAL */}
            <div style={{ background: '#fff', padding: '16px', borderRadius: '14px', border: '1px solid #cbd5e1', marginBottom: '25px', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)' }}>
              <div className="psm-filter-bar">
                <div className="psm-filter-tabs">
                  <button onClick={() => { setModalidadFiltro('virtual'); setVideoActivo(null); setLaboratorioSeleccionado(null); }} style={{ flex: '0 1 auto', padding: '10px 18px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer', backgroundColor: modalidadFiltro === 'virtual' ? '#2563eb' : '#f1f5f9', color: modalidadFiltro === 'virtual' ? '#fff' : '#334155', fontSize: '13px' }}>
                    Modalidad Virtual ({cursosCatalogo.filter(c => (c.tipo || 'Virtual') === 'Virtual' && (puedeGestionarCursos || c.estado !== 'inactivo')).length})
                  </button>
                  <button onClick={() => { setModalidadFiltro('presencial'); setVideoActivo(null); setLaboratorioSeleccionado(null); }} style={{ flex: '0 1 auto', padding: '10px 18px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer', backgroundColor: modalidadFiltro === 'presencial' ? '#059669' : '#f1f5f9', color: modalidadFiltro === 'presencial' ? '#fff' : '#334155', fontSize: '13px' }}>
                    Modalidad Presencial ({cursosCatalogo.filter(c => c.tipo === 'Presencial' && (puedeGestionarCursos || c.estado !== 'inactivo')).length})
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="🔍 Buscar clase o profesor..."
                  value={busqueda}
                  onChange={(e) => {
                    setBusqueda(e.target.value);
                    if (e.target.value.length >= 3) {
                      registrarEventoGA4('search', { search_term: e.target.value });
                      registrarPalabraClaveBuscada(e.target.value);
                    }
                  }}
                  style={{ flex: 1, minWidth: 'min(220px, 100%)', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {videoActivo && (
              <div style={{ background: '#0f172a', padding: '20px', borderRadius: '14px', color: '#fff', marginBottom: '30px', boxShadow: '0 14px 30px rgba(0,0,0,0.25)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                  <h3 style={{ margin: 0, color: '#38bdf8', fontSize: '16px' }}>Reproduciendo Sesión: {videoActivo.titulo}</h3>
                  <button onClick={() => setVideoActivo(null)} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Cerrar Video</button>
                </div>
                <video controls autoPlay style={{ width: '100%', maxHeight: '420px', borderRadius: '8px', background: '#000' }}>
                  <source src={videoActivo.videoUrl || videoActivo.video_demo_url} type="video/mp4" />
                </video>
              </div>
            )}

            <div className="courses-grid-focus">
              {clasesInternasFiltradas.length === 0 ? (
                <div style={{ gridColumn: '1 / -1', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '14px', padding: '36px 20px', textAlign: 'center' }}>
                  <h3 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '17px' }}>No hay cursos que coincidan con tu búsqueda</h3>
                  <p style={{ margin: '0 0 16px 0', color: '#64748b', fontSize: '13px' }}>
                    Prueba buscando otro tema o docente, o cambia entre modalidad Virtual y Presencial.
                  </p>
                  <button
                    type="button"
                    onClick={() => setBusqueda('')}
                    style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                  >
                    Limpiar búsqueda
                  </button>
                </div>
              ) : (
                clasesInternasFiltradas.map((item) => {
                  const esVirtual = (item.tipo || 'Virtual') === 'Virtual';
                  const estaInactivo = item.estado === 'inactivo';
                  return (
                    <div key={item.id} className="focus-card-item" style={{ opacity: estaInactivo ? 0.65 : 1 }}>
                      <div className="card-image-wrapper" style={{ background: '#0f172a' }}>
                        <img
                          src={item.imagen_url}
                          alt={item.titulo}
                          onError={(e) => {
                            if (e.currentTarget.src !== DEFAULT_CURSO_IMG) e.currentTarget.src = DEFAULT_CURSO_IMG;
                          }}
                        />
                        <span className="badge-status" style={{ background: estaInactivo ? '#ef4444' : '#10b981' }}>{estaInactivo ? 'Deshabilitado' : 'Habilitado'}</span>
                      </div>
                      <div className="card-body-content">
                        <h3>{item.titulo}</h3>
                        <p>{item.descripcion}</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '15px' }}>
                          <span><strong>Horario:</strong> {item.horario || 'Por definir'}</span>
                          <span><strong>Docente:</strong> {item.instructor || 'Staff Académico'}</span>
                          <span><strong>Precio Tienda:</strong> S/ {Number(item.precio || 100).toFixed(2)}</span>
                        </div>

                        {/* GRABACIÓN Y ZOOM / SEDE DISPONIBLE PARA ESTUDIANTES, DOCENTES Y ADMIN */}
                        <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                          {esVirtual ? (
                            <>
                              <button className="card-action-btn" style={{ flex: 1 }} onClick={() => solicitarAccesoCursoPrivado(item, 'grabacion')}>Grabación</button>
                              <button className="card-action-btn" style={{ flex: 1, backgroundColor: '#10b981' }} onClick={() => solicitarAccesoCursoPrivado(item, 'zoom')}>Zoom</button>
                            </>
                          ) : (
                            <button className="card-action-btn" onClick={() => solicitarAccesoCursoPrivado(item, 'sede')} style={{ backgroundColor: '#059669', width: '100%' }}>Ver Sede</button>
                          )}
                        </div>

                        {/* EVALUACIÓN Y ENTREGA DE ARCHIVOS EXCLUSIVO PARA ESTUDIANTES */}
                        {esAlumno && (
                          <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                            <button onClick={() => abrirEvaluacionSegura(item)} style={{ flex: 1, background: '#0f172a', color: '#38bdf8', border: '1px solid #334155', padding: '7px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>
                              📝 Evaluación
                            </button>
                            <button onClick={() => { setModalSubirArchivoCurso(item); setEstadoValidacionArchivo(null); }} style={{ flex: 1, background: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', padding: '7px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>
                              📎 Subir Archivo
                            </button>
                          </div>
                        )}

                        {/* HABILITAR / DESHABILITAR CURSO PARA DOCENTES Y ADMIN */}
                        {puedeGestionarCursos && (
                          <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                            <button onClick={() => handleToggleEstadoCurso(item)} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: estaInactivo ? '#dcfce7' : '#fee2e2', color: estaInactivo ? '#166534' : '#991b1b' }}>
                              {estaInactivo ? '✓ Habilitar Curso en Tienda' : '✕ Deshabilitar Curso'}
                            </button>
                            {item.esPersonalizado && (
                              <button
                                type="button"
                                onClick={() => handleEliminarCursoPersonalizado(item)}
                                aria-label={`Eliminar curso ${item.titulo}`}
                                title="Eliminar curso agregado"
                                style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #fecaca', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: '#fff1f2', color: '#be123c' }}
                              >
                                🗑️
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* SECCIÓN 3: DOCENTES DESTACADOS */}
        {esAlumno && (
          <div ref={seccionDocentesRef} style={{ width: '100%', scrollMarginTop: '90px' }}>
            <div className="dashboard-container">
              <div style={{ borderBottom: '2px solid #cbd5e1', paddingBottom: '12px', marginBottom: '25px' }}>
                <h2 style={{ fontSize: '22px', color: '#0f172a', margin: 0, fontWeight: '800' }}>DOCENTES & INSTRUCTORES</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(230px, 100%), 1fr))', gap: '20px' }}>
                {docentesDestacados.map(docente => (
                  <div key={docente.id} style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #cbd5e1', overflow: 'hidden', textAlign: 'center', boxShadow: '0 6px 16px rgba(15, 23, 42, 0.05)' }}>
                    <img
                      src={docente.foto}
                      alt={docente.nombre}
                      onError={(e) => {
                        if (e.currentTarget.src !== DEFAULT_CURSO_IMG) e.currentTarget.src = DEFAULT_CURSO_IMG;
                      }}
                      style={{ width: '100%', height: '200px', objectFit: 'cover', objectPosition: 'top' }}
                    />
                    <div style={{ padding: '15px' }}>
                      <h3 style={{ margin: '0 0 5px 0', fontSize: '15px', color: '#1e293b', fontWeight: 'bold' }}>{docente.nombre}</h3>
                      <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#2563eb', fontWeight: 'bold' }}>{docente.especialidad}</p>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b', background: '#f1f5f9', padding: '6px', borderRadius: '6px' }}><strong>Sede:</strong> {docente.sede}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SECCIÓN 4: BIBLIOTECA VIRTUAL FLIPBOOK 3D (INTERFAZ ACADÉMICA LIMPIA) */}
        <div ref={seccionBibliotecaRef} style={{ width: '100%', scrollMarginTop: '90px' }}>
          <div className="dashboard-container">
            <div style={{ borderBottom: '2px solid #cbd5e1', paddingBottom: '12px', marginBottom: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ fontSize: '22px', color: '#0f172a', margin: 0, fontWeight: '800' }}>BIBLIOTECA VIRTUAL (FLIPBOOK 3D)</h2>
              {puedeGestionarCursos && (
                <button
                  type="button"
                  onClick={() => {
                    setErrorLibroForm('');
                    setArchivoPdfNuevoLibro(null);
                    setPortadaPreviewNuevoLibro('');
                    setNuevoLibroForm(prev => ({ ...prev, autor: prev.autor || usuarioLogueado || 'Ing. Fabrizio Barzola' }));
                    setModalNuevoLibro(true);
                  }}
                  style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)' }}
                >
                  + Añadir Nuevo Libro PDF
                </button>
              )}
            </div>

            {notificacionBiblioteca && (
              <div role="status" style={{ marginBottom: '18px', padding: '12px 16px', borderRadius: '10px', background: '#dcfce7', color: '#166534', border: '1px solid #86efac', fontWeight: 'bold', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{notificacionBiblioteca}</span>
                <button type="button" onClick={() => setNotificacionBiblioteca('')} aria-label="Cerrar aviso biblioteca" style={{ background: 'none', border: 'none', color: '#166534', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(235px, 100%), 1fr))', gap: '20px' }}>
              {listaLibros.map((libro) => (
                <div key={libro.id} style={{ background: '#fff', borderRadius: '14px', border: '1px solid #cbd5e1', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 6px 16px rgba(15, 23, 42, 0.05)' }}>
                  <img
                    src={libro.portada}
                    alt={libro.titulo}
                    onError={(e) => {
                      if (e.currentTarget.src !== DEFAULT_LIBRO_PORTADA) e.currentTarget.src = DEFAULT_LIBRO_PORTADA;
                    }}
                    style={{ width: '100%', height: '210px', objectFit: 'cover' }}
                  />
                  <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <span style={{ fontSize: '11px', color: '#2563eb', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px' }}>{libro.modulo || libro.categoria}</span>
                    <h3 style={{ fontSize: '15px', color: '#0f172a', margin: '0 0 8px 0', fontWeight: 'bold' }}>{libro.titulo}</h3>
                    <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 15px 0' }}>Autor: {libro.autor}</p>
                    <div style={{ marginTop: 'auto', display: 'flex', gap: '6px' }}>
                      <button onClick={() => abrirLibroConEnlaceTemporal(libro)} style={{ flex: 1, padding: '10px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>
                        Leer en Flipbook 3D
                      </button>
                      {puedeGestionarCursos && libro.esPersonalizado && (
                        <button
                          type="button"
                          onClick={() => handleEliminarLibroPersonalizado(libro)}
                          aria-label={`Eliminar libro ${libro.titulo}`}
                          title="Eliminar libro agregado"
                          style={{ padding: '10px 12px', background: '#fff1f2', color: '#be123c', border: '1px solid #fecaca', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECCIÓN 5: CENTRO DE MENSAJERÍA ACADÉMICA (TEMA OSCURO EN PC Y MÓVIL)     */}
        {/* ========================================================================= */}
        <div ref={seccionMensajesRef} style={{ width: '100%', scrollMarginTop: '90px' }}>
          <div className="dashboard-container">
            <div style={{ background: '#0f172a', padding: '20px 24px', borderRadius: '16px 16px 0 0', border: '1px solid #1e293b', borderBottom: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#f8fafc', margin: 0, fontWeight: '800' }}>
                  💬 CENTRO DE MENSAJERÍA ACADÉMICA
                </h2>
              </div>

              {esAdmin && (
                <button
                  type="button"
                  onClick={() => setModoSupervisionAdmin(!modoSupervisionAdmin)}
                  style={{
                    background: modoSupervisionAdmin ? '#1e293b' : '#334155',
                    color: modoSupervisionAdmin ? '#38bdf8' : '#cbd5e1',
                    border: '1px solid #475569',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  {modoSupervisionAdmin ? '👁️ Supervisión Global Admin: ACTIVA' : '👁️ Activar Supervisión Global Admin'}
                </button>
              )}
            </div>

            <div className="psm-chat-grid" style={{ borderRadius: '0 0 16px 16px' }}>
              
              {/* COLUMNA IZQUIERDA: LISTA DE CONTACTOS */}
              <div className="psm-chat-sidebar">
                <div style={{ padding: '16px', borderBottom: '1px solid #1e293b' }}>
                  <div style={{ fontSize: '11px', color: '#38bdf8', marginBottom: '8px', fontWeight: 'bold', letterSpacing: '0.3px' }}>
                    CONECTADO COMO: @{usernameActual} ({rolUsuario.toUpperCase()})
                  </div>
                  <input
                    type="text"
                    placeholder="🔍 Buscar docente, alumno o admin..."
                    value={busquedaContactoChat}
                    onChange={e => setBusquedaContactoChat(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #334155', background: '#1e293b', color: '#fff', fontSize: '13px', boxSizing: 'border-box', outline: 'none' }}
                  />
                </div>

                <div style={{ flex: 1, overflowY: 'auto' }}>
                  {/* Canal General / Bandeja Global */}
                  <div
                    onClick={() => setContactoActivoChat('todos')}
                    style={{
                      padding: '14px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #1e293b',
                      background: contactoActivoChat === 'todos' ? '#1e3a8a' : 'transparent',
                      transition: '0.15s'
                    }}
                  >
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '18px', flexShrink: 0 }}>
                      📢
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {esAdmin && modoSupervisionAdmin ? 'Todos los Mensajes (Global)' : 'Canal General (@todos)'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                        {esAdmin && modoSupervisionAdmin ? 'Incluye chats Alumno ↔ Docente' : 'Comunicados para toda el aula'}
                      </div>
                    </div>
                    <span style={{ background: 'rgba(255,255,255,0.15)', padding: '2px 8px', borderRadius: '99px', fontSize: '11px', fontWeight: 'bold', color: '#fff' }}>
                      {mensajesBD.length}
                    </span>
                  </div>

                  {/* Lista de Usuarios Reales */}
                  {contactosChat.map(u => {
                    const seleccionado = contactoActivoChat.toLowerCase() === u.usuario.toLowerCase();
                    const iniciales = (u.nombres || u.usuario).slice(0, 2).toUpperCase();
                    const colorAvatar = u.rol === 'admin' ? '#991b1b' : u.rol === 'docente' ? '#0369a1' : '#6d28d9';
                    const cantMensajesConUsuario = mensajesBD.filter(m =>
                      (m.remitente || '').toLowerCase() === u.usuario.toLowerCase() ||
                      (m.destinatario || '').toLowerCase() === u.usuario.toLowerCase()
                    ).length;

                    return (
                      <div
                        key={u.id || u.usuario}
                        onClick={() => setContactoActivoChat(u.usuario)}
                        style={{
                          padding: '12px 16px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          cursor: 'pointer',
                          borderBottom: '1px solid #1e293b',
                          background: seleccionado ? '#1e3a8a' : 'transparent',
                          transition: '0.15s'
                        }}
                      >
                        <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: colorAvatar, color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '13px', flexShrink: 0 }}>
                          {iniciales}
                        </div>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong style={{ fontSize: '13px', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.nombres}</strong>
                            <span style={{ fontSize: '10px', textTransform: 'uppercase', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.1)', color: '#94a3b8', fontWeight: 'bold' }}>
                              {u.rol}
                            </span>
                          </div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                            @{u.usuario} {cantMensajesConUsuario > 0 ? `• ${cantMensajesConUsuario} msj` : ''}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* COLUMNA DERECHA: VENTANA DE CONVERSACIÓN OSCURA */}
              <div className="psm-chat-main">
                {/* Cabecera del Chat */}
                <div style={{ padding: '14px 20px', background: '#161f33', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', color: '#ffffff', fontWeight: 'bold' }}>
                      {infoContactoSeleccionado.nombres} <span style={{ color: '#38bdf8', fontSize: '14px' }}>(@{infoContactoSeleccionado.usuario})</span>
                    </h3>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {esAdmin && modoSupervisionAdmin
                        ? 'Modo Supervisión Admin: Viendo mensajes directos y mensajes dirigidos a docentes'
                        : `Conversación directa con @${infoContactoSeleccionado.usuario}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => cargarMensajesDesdeBD(usernameActual)}
                    style={{ background: '#334155', border: '1px solid #475569', padding: '7px 14px', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold', color: '#f8fafc' }}
                  >
                    ↻ Actualizar
                  </button>
                </div>

                {/* Historial de Burbujas de Mensajes en Tema Oscuro */}
                <div ref={chatScrollRef} style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', background: '#111827' }}>
                  {mensajesConversacionActiva.length === 0 ? (
                    <div style={{ margin: 'auto', textAlign: 'center', color: '#94a3b8', maxWidth: '340px' }}>
                      <div style={{ fontSize: '36px', marginBottom: '8px' }}>💬</div>
                      <strong style={{ display: 'block', color: '#e2e8f0', marginBottom: '4px' }}>Sin mensajes en esta conversación</strong>
                      <span style={{ fontSize: '12px' }}>Escribe un mensaje abajo para conversar con @{infoContactoSeleccionado.usuario}.</span>
                    </div>
                  ) : (
                    mensajesConversacionActiva.map((m, idx) => {
                      const esMio = (m.remitente || '').toLowerCase() === (usernameActual || '').toLowerCase();
                      const horaFormateada = m.fecha_envio
                        ? new Date(m.fecha_envio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : 'Ahora';

                      return (
                        <div
                          key={m.id || idx}
                          className="psm-chat-msg-bubble"
                          style={{
                            alignSelf: esMio ? 'flex-end' : 'flex-start',
                            maxWidth: '78%',
                            background: esMio ? '#1d4ed8' : '#1e293b',
                            color: '#ffffff',
                            padding: '12px 16px',
                            borderRadius: esMio ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
                            border: esMio ? '1px solid #2563eb' : '1px solid #334155'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '4px', fontSize: '11px' }}>
                            <strong style={{ color: esMio ? '#93c5fd' : '#38bdf8' }}>
                              @{m.remitente} ({m.rol_remitente || 'usuario'}) ➔ @{m.destinatario}
                            </strong>
                            <span style={{ color: '#cbd5e1' }}>{horaFormateada}</span>
                          </div>
                          {m.asunto && m.asunto !== 'Chat Académico' && (
                            <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '4px', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.12)', width: 'fit-content' }}>
                              📌 {m.asunto}
                            </div>
                          )}
                          <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.45', wordBreak: 'break-word', color: '#f8fafc' }}>{m.contenido}</p>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Barra Inferior Oscura para Escribir y Enviar Mensaje */}
                <form onSubmit={handleEnviarMensajeBD} style={{ padding: '14px 18px', background: '#161f33', borderTop: '1px solid #1e293b', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 'bold' }}>
                      Para: <strong style={{ color: '#38bdf8' }}>@{contactoActivoChat}</strong>
                    </span>
                    <input
                      type="text"
                      placeholder="Asunto opcional..."
                      value={asuntoMsg}
                      onChange={e => setAsuntoMsg(e.target.value)}
                      style={{ flex: 1, minWidth: '150px', padding: '6px 10px', borderRadius: '6px', border: '1px solid #334155', background: '#0f172a', color: '#fff', fontSize: '12px', outline: 'none' }}
                    />
                    {estadoEnvioMsg && <span style={{ fontSize: '12px', color: '#34d399', fontWeight: 'bold' }}>{estadoEnvioMsg}</span>}
                  </div>
                  <div className="psm-chat-input-row" style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      placeholder={`Escribe un mensaje para @${contactoActivoChat}...`}
                      value={contenidoMsg}
                      onChange={e => setContenidoMsg(e.target.value)}
                      required
                      style={{ flex: 1, minWidth: 0, padding: '12px 14px', borderRadius: '10px', border: '1px solid #334155', background: '#0f172a', color: '#fff', fontSize: '14px', outline: 'none' }}
                    />
                    <button
                      type="submit"
                      style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '0 20px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px', whiteSpace: 'nowrap', flexShrink: 0 }}
                    >
                      Enviar ➤
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECCIÓN EXCLUSIVA DEL ADMIN: DASHBOARD EJECUTIVO DE POSICIONAMIENTO SEO   */}
        {/* ========================================================================= */}
        {esAdmin && (
          <div ref={seccionSeoAnalyticsRef} style={{ width: '100%', scrollMarginTop: '90px' }}>
            <div className="dashboard-container">
              <div className="psm-dark-panel" style={{ background: 'linear-gradient(180deg, #0b1120 0%, #0f172a 100%)', color: '#f8fafc', borderRadius: '20px', border: '1px solid #1e293b', boxShadow: '0 22px 45px rgba(2, 6, 23, 0.4)' }}>
                
                {/* CABECERA EJECUTIVA CON VISOR INTEGRADO (SIN VENTANAS NEGRAS EXTERNAS) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '18px', marginBottom: '22px', flexWrap: 'wrap', gap: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: 'linear-gradient(135deg, rgba(37,99,235,0.25), rgba(56,189,248,0.15))', border: '1px solid rgba(56, 189, 248, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 }}>
                      📈
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px', flexWrap: 'wrap' }}>
                        <span style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.35)', padding: '2px 8px', borderRadius: '99px', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                          ✓ Infraestructura Verificada en Producción
                        </span>
                        <span className="psm-live-dot" title="Sincronizado con dataLayer" />
                      </div>
                      <h2 style={{ margin: 0, fontSize: 'clamp(16px, 2.5vw, 20px)', color: '#fff', fontWeight: '800' }}>
                        CENTRO EJECUTIVO DE POSICIONAMIENTO DIGITAL & ANALÍTICA WEB
                      </h2>
                    </div>
                  </div>

                  {/* BOTONES EJECUTIVOS: ABREN EL VISOR MODERNO INTEGRADO EN LA MISMA PÁGINA */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <a href="https://search.google.com/search-console?resource_id=https%3A%2F%2Fportico-san-marcos.vercel.app%2F" target="_blank" rel="noreferrer" style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', padding: '9px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', textDecoration: 'none', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.35)' }}>
                      🔎 Search Console ↗
                    </a>
                    <a href="https://tagmanager.google.com/" target="_blank" rel="noreferrer" style={{ background: '#1e293b', color: '#38bdf8', border: '1px solid #334155', padding: '9px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', textDecoration: 'none' }}>
                      🏷️ {GTM_CONTAINER_ID} ↗
                    </a>
                    <button type="button" onClick={() => setModalArchivoTecnico('sitemap')} style={{ background: '#1e293b', color: '#34d399', border: '1px solid #10b981', padding: '9px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                      🗺️ Inspector Sitemap.xml
                    </button>
                    <button type="button" onClick={() => setModalArchivoTecnico('robots')} style={{ background: '#1e293b', color: '#cbd5e1', border: '1px solid #475569', padding: '9px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                      🤖 Inspector Robots.txt
                    </button>
                    <button type="button" onClick={() => setModalArchivoTecnico('schema')} style={{ background: '#1e293b', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.4)', padding: '9px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                      🏢 Schema JSON-LD
                    </button>
                  </div>
                </div>

                {/* 3 TARJETAS KPI EJECUTIVAS CON MÉTRICAS VISUALES */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', gap: '16px', marginBottom: '22px' }}>
                  
                  {/* KPI 1: GOOGLE TAG MANAGER & GA4 */}
                  <div
                    onClick={() => setVistaSeoActiva(vistaSeoActiva === 'gtm' ? 'todo' : 'gtm')}
                    className={`psm-seo-kpi-card ${vistaSeoActiva === 'gtm' ? 'activa' : ''}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>1. Google Tag Manager & GA4</span>
                      <span style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', padding: '3px 9px', borderRadius: '99px', fontSize: '11px', fontWeight: 'bold' }}>
                        ● {GTM_CONTAINER_ID}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '10px' }}>
                      <strong style={{ fontSize: '34px', color: '#38bdf8', fontWeight: '800', lineHeight: 1 }}>{eventosGA4.length}</strong>
                      <span style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: 'bold' }}>Eventos Reales en dataLayer</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: '#091326', borderRadius: '99px', overflow: 'hidden', marginBottom: '10px' }}>
                      <div style={{ width: `${Math.min(100, eventosGA4.length * 5)}%`, height: '100%', background: 'linear-gradient(90deg, #2563eb, #38bdf8)', borderRadius: '99px', transition: 'width 0.3s ease' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8' }}>
                      <span>Medición de tráfico y conversión</span>
                      <strong style={{ color: '#38bdf8' }}>{vistaSeoActiva === 'gtm' ? 'Ver Todo ↺' : 'Enfocar módulo →'}</strong>
                    </div>
                  </div>

                  {/* KPI 2: GOOGLE SEARCH CONSOLE & KEYWORDS */}
                  <div
                    onClick={() => setVistaSeoActiva(vistaSeoActiva === 'keywords' ? 'todo' : 'keywords')}
                    className={`psm-seo-kpi-card ${vistaSeoActiva === 'keywords' ? 'activa' : ''}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>2. Search Console & Keywords</span>
                      <span style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', padding: '3px 9px', borderRadius: '99px', fontSize: '11px', fontWeight: 'bold' }}>
                        ✓ Dominio Verificado
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '10px' }}>
                      <strong style={{ fontSize: '34px', color: '#34d399', fontWeight: '800', lineHeight: 1 }}>{totalBusquedasKeywords}</strong>
                      <span style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: 'bold' }}>Consultas ({keywordsRegistradas.length} Keywords SEO)</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: '#091326', borderRadius: '99px', overflow: 'hidden', marginBottom: '10px' }}>
                      <div style={{ width: `${Math.min(100, Math.max(15, totalBusquedasKeywords))}%`, height: '100%', background: 'linear-gradient(90deg, #059669, #34d399)', borderRadius: '99px', transition: 'width 0.3s ease' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8' }}>
                      <span>Token HTML: {verificacionDOMActiva.metaGSC.slice(0, 12)}...</span>
                      <strong style={{ color: '#34d399' }}>{vistaSeoActiva === 'keywords' ? 'Ver Todo ↺' : 'Enfocar módulo →'}</strong>
                    </div>
                  </div>

                  {/* KPI 3: GOOGLE BUSINESS PROFILE & SITEMAP */}
                  <div
                    onClick={() => setVistaSeoActiva(vistaSeoActiva === 'local' ? 'todo' : 'local')}
                    className={`psm-seo-kpi-card ${vistaSeoActiva === 'local' ? 'activa' : ''}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>3. Business Profile & Sitemap</span>
                      <span style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', padding: '3px 9px', borderRadius: '99px', fontSize: '11px', fontWeight: 'bold' }}>
                        San Miguel, Lima
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '10px' }}>
                      <strong style={{ fontSize: '34px', color: '#fbbf24', fontWeight: '800', lineHeight: 1 }}>{RUTAS_SITEMAP_OFICIAL.length}</strong>
                      <span style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: 'bold' }}>URLs Indexables + Ficha Local</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: '#091326', borderRadius: '99px', overflow: 'hidden', marginBottom: '10px' }}>
                      <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, #d97706, #fbbf24)', borderRadius: '99px' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8' }}>
                      <span>Av. Federico Gallese N° 370</span>
                      <strong style={{ color: '#fbbf24' }}>{vistaSeoActiva === 'local' ? 'Ver Todo ↺' : 'Enfocar módulo →'}</strong>
                    </div>
                  </div>
                </div>

                {/* BARRA DE NAVEGACIÓN DE MÓDULOS DE PRESENTACIÓN */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap', background: '#161f33', padding: '6px', borderRadius: '12px', border: '1px solid #1e293b' }}>
                  {[
                    { id: 'todo', label: '🎛️ Vista Ejecutiva Completa' },
                    { id: 'keywords', label: '🔑 Palabras Clave & Buscador (Search Console)' },
                    { id: 'gtm', label: `⚡ Tráfico y Eventos en Vivo (${GTM_CONTAINER_ID})` },
                    { id: 'local', label: '📍 Perfil de Empresa en Google & Sitemap' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setVistaSeoActiva(tab.id)}
                      style={{
                        flex: 1,
                        minWidth: 'min(175px, 100%)',
                        padding: '10px 14px',
                        borderRadius: '8px',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '12px',
                        background: vistaSeoActiva === tab.id ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : 'transparent',
                        color: vistaSeoActiva === tab.id ? '#ffffff' : '#94a3b8',
                        transition: '0.2s'
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* CONTENIDO DINÁMICO SEGÚN LA PESTAÑA ACTIVA */}
                <div style={{ display: 'grid', gridTemplateColumns: vistaSeoActiva === 'todo' ? 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))' : '1fr', gap: '18px' }}>
                  
                  {/* MÓDULO A: GRÁFICO DE BARRAS DE PALABRAS CLAVE + CONTROL EN VIVO */}
                  {(vistaSeoActiva === 'todo' || vistaSeoActiva === 'keywords') && (
                    <div style={{ background: '#161f33', border: '1px solid #334155', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '15px', color: '#38bdf8' }}>
                            🔑 Palabras Clave Configuradas y Búsquedas de Usuarios
                          </h4>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                            Conectado en tiempo real al buscador de la tienda y del aula virtual
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => alternarModoContadoresKeywords(true)}
                            style={{ background: '#0f172a', color: '#34d399', border: '1px solid #059669', padding: '5px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                            title="Pone los contadores en 0 para contar únicamente las búsquedas en vivo hechas durante la exposición"
                          >
                            🎯 Iniciar desde 0 (En Vivo)
                          </button>
                          <button
                            type="button"
                            onClick={() => alternarModoContadoresKeywords(false)}
                            style={{ background: '#0f172a', color: '#38bdf8', border: '1px solid #334155', padding: '5px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                          >
                            📊 Base Demo
                          </button>
                        </div>
                      </div>

                      {/* PROBADOR INTERACTIVO DE PALABRAS CLAVE PARA DEMOSTRAR AL SUPERIOR */}
                      <form onSubmit={handleProbarKeywordEnVivo} className="psm-seo-sim-form" style={{ display: 'flex', gap: '8px' }}>
                        <input
                          type="text"
                          placeholder="Simular búsqueda de usuario en vivo (ej: robótica, plc, esp32)..."
                          value={keywordSimuladaInput}
                          onChange={e => setKeywordSimuladaInput(e.target.value)}
                          style={{ flex: 1, minWidth: 0, padding: '10px 12px', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: '#fff', fontSize: '12px', outline: 'none' }}
                        />
                        <button type="submit" style={{ background: '#059669', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                          + Registrar Búsqueda
                        </button>
                      </form>

                      {/* BARRAS DE PROGRESO VISUALES EN LUGAR DE TABLA RECARGADA DE TEXTO */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '310px', overflowY: 'auto', paddingRight: '4px' }}>
                        {keywordsRegistradas.map((kw, i) => {
                          const valorActual = Number(kw.busquedasSitio || 0);
                          const porcentaje = valorActual === 0 ? 4 : Math.min(100, Math.round((valorActual / maxBusquedasKeyword) * 100));
                          return (
                            <div key={i} style={{ background: '#0f172a', padding: '11px 14px', borderRadius: '10px', border: '1px solid #1e293b' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '8px' }}>
                                <div>
                                  <strong style={{ fontSize: '12.5px', color: '#f8fafc', display: 'block' }}>{kw.keyword}</strong>
                                  <span style={{ fontSize: '10.5px', color: '#64748b' }}>Origen: {kw.origen}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                  <span style={{ fontSize: '10px', background: 'rgba(16,185,129,0.12)', color: '#34d399', padding: '2px 7px', borderRadius: '99px', fontWeight: 'bold' }}>
                                    {kw.estadoGSC}
                                  </span>
                                  <strong style={{ fontSize: '13px', color: '#38bdf8' }}>{valorActual} búsq.</strong>
                                </div>
                              </div>
                              <div style={{ width: '100%', height: '7px', background: '#1e293b', borderRadius: '99px', overflow: 'hidden' }}>
                                <div
                                  style={{
                                    width: `${porcentaje}%`,
                                    height: '100%',
                                    background: i === 0 ? 'linear-gradient(90deg, #10b981, #34d399)' : 'linear-gradient(90deg, #2563eb, #38bdf8)',
                                    borderRadius: '99px',
                                    transition: 'width 0.35s ease'
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* MÓDULO B: MONITOR EN VIVO DE GOOGLE TAG MANAGER CON FILTROS Y PING DE PRUEBA */}
                  {(vistaSeoActiva === 'todo' || vistaSeoActiva === 'gtm') && (
                    <div style={{ background: '#161f33', border: '1px solid #334155', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '15px', color: '#38bdf8' }}>
                            ⚡ Flujo de Comportamiento en Vivo ({GTM_CONTAINER_ID})
                          </h4>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                            Registro automático de eventos enviados a Google Analytics / Tag Manager
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => registrarEventoGA4('auditoria_presentacion', { item_name: `Prueba en vivo frente a supervisor (${GTM_CONTAINER_ID})` })}
                          style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', border: 'none', padding: '7px 13px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                          ⚡ Emitir Evento de Prueba
                        </button>
                      </div>

                      {/* PÍLDORAS DE FILTRO DE EVENTOS */}
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {[
                          { id: 'todos', txt: 'Todos' },
                          { id: 'login', txt: '🔐 Sesiones' },
                          { id: 'select_content', txt: '🎓 Cursos / Zoom' },
                          { id: 'search', txt: '🔍 Búsquedas' },
                          { id: 'cart', txt: '🛒 Carrito' }
                        ].map(f => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setFiltroEventoGTM(f.id)}
                            style={{
                              padding: '5px 11px',
                              borderRadius: '99px',
                              border: '1px solid #334155',
                              background: filtroEventoGTM === f.id ? '#38bdf8' : '#0f172a',
                              color: filtroEventoGTM === f.id ? '#0f172a' : '#cbd5e1',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              cursor: 'pointer'
                            }}
                          >
                            {f.txt}
                          </button>
                        ))}
                      </div>

                      {/* LISTA VISUAL DE EVENTOS */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '310px', overflowY: 'auto' }}>
                        {eventosGTMFiltrados.map((ev, idx) => {
                          const colorBadge = ev.evento.includes('login')
                            ? '#059669'
                            : ev.evento.includes('search')
                            ? '#d97706'
                            : ev.evento.includes('cart')
                            ? '#7c3aed'
                            : '#1d4ed8';
                          return (
                            <div key={ev.id || idx} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                                <span style={{ background: colorBadge, color: '#fff', padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold', flexShrink: 0 }}>
                                  {ev.evento}
                                </span>
                                <span style={{ color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ev.detalle}</span>
                              </div>
                              <span style={{ color: '#94a3b8', fontSize: '11px', whiteSpace: 'nowrap' }}>{ev.fecha}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* MÓDULO C: FICHA VISUAL GOOGLE BUSINESS PROFILE + ÁRBOL DE SITEMAP XML */}
                  {(vistaSeoActiva === 'todo' || vistaSeoActiva === 'local') && (
                    <div style={{ background: '#161f33', border: '1px solid #334155', borderRadius: '14px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', gridColumn: vistaSeoActiva === 'todo' ? '1 / -1' : 'auto', minWidth: 0 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(265px, 100%), 1fr))', gap: '16px' }}>
                        
                        {/* TARJETA ESTILO GOOGLE MAPS / BUSINESS PROFILE */}
                        <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                              <div>
                                <span style={{ fontSize: '10px', color: '#38bdf8', fontWeight: 'bold', textTransform: 'uppercase' }}>Ficha Oficial Google Business Profile</span>
                                <h4 style={{ margin: '2px 0', fontSize: '17px', color: '#fff', fontWeight: '800' }}>{GBP_DATOS_REALES.nombre}</h4>
                                <span style={{ fontSize: '12px', color: '#fbbf24' }}>★★★★★ 5.0 • {GBP_DATOS_REALES.categoria}</span>
                              </div>
                              <span style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                                24 Horas
                              </span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#cbd5e1', marginTop: '10px' }}>
                              <div>📍 <strong>Dirección:</strong> {GBP_DATOS_REALES.direccion}</div>
                              <div>📞 <strong>Teléfono:</strong> {GBP_DATOS_REALES.telefono}</div>
                              <div>🌐 <strong>Web:</strong> {GBP_DATOS_REALES.sitioWeb}</div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '10px', borderTop: '1px solid #1e293b' }}>
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(GBP_DATOS_REALES.direccion)}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{ flex: 1, textAlign: 'center', background: '#2563eb', color: '#fff', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold', textDecoration: 'none' }}
                            >
                              📍 Abrir en Google Maps ↗
                            </a>
                            <button
                              type="button"
                              onClick={() => setModalArchivoTecnico('schema')}
                              style={{ flex: 1, background: '#1e293b', color: '#38bdf8', border: '1px solid #334155', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                              🏢 Ver Código Schema JSON-LD
                            </button>
                          </div>
                        </div>

                        {/* ÁRBOL INTERACTIVO DE URLS DEL SITEMAP XML */}
                        <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '16px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <strong style={{ fontSize: '13px', color: '#34d399' }}>🗺️ URLs Registradas en /sitemap.xml (Search Console)</strong>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>6 Rutas Activas</span>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                            {RUTAS_SITEMAP_OFICIAL.map((item, idx) => (
                              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#161f33', padding: '7px 10px', borderRadius: '8px', fontSize: '11px' }}>
                                <span style={{ color: '#e2e8f0', fontWeight: 'bold' }}>{item.nombre}</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ color: '#94a3b8' }}>{item.frecuencia}</span>
                                  <span style={{ background: '#059669', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                                    Prio: {item.prioridad.toFixed(1)}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECCIÓN EXCLUSIVA DEL ADMIN: PANEL DE PROTECCIÓN Y AUDITORÍA EN SERVIDOR  */}
        {/* ========================================================================= */}
        {esAdmin && (
          <div ref={seccionSeguridadRef} style={{ width: '100%', scrollMarginTop: '90px' }}>
            <div className="dashboard-container">
              <div className="psm-dark-panel" style={{ background: '#0f172a', color: '#f8fafc', borderRadius: '18px', border: '1px solid #1e293b', boxShadow: '0 14px 32px rgba(15, 23, 42, 0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '14px', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 'clamp(16px, 2.5vw, 20px)', color: '#38bdf8', fontWeight: '800' }}>🛡️ MATRIZ DE PROTECCIÓN Y AUDITORÍA EN SERVIDOR (SOLO ADMIN)</h2>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>Monitoreo en vivo de los 7 controles de arquitectura cliente-servidor en Backend</span>
                  </div>
                  <span style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10b981', color: '#34d399', padding: '6px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: 'bold' }}>
                    ✓ 7 / 7 Controles Activos en Servidor
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(245px, 100%), 1fr))', gap: '12px' }}>
                  {[
                    { riesgo: 'Compartir enlaces de cursos privados', proteccion: 'Validación de matrícula en servidor (/api/seguridad/acceso-curso)' },
                    { riesgo: 'Descargar PDF sin autorización', proteccion: 'Descargas mediante enlaces temporales (/api/seguridad/enlace-pdf-temporal)' },
                    { riesgo: 'Compartir cuentas', proteccion: `Control de sesiones y dispositivos (${dispositivoActual})` },
                    { riesgo: 'Alterar el precio de un curso', proteccion: 'Precio validado exclusivamente en backend (/api/seguridad/crear-orden-compra)' },
                    { riesgo: 'Falsificar una compra', proteccion: 'Confirmación de pago mediante servidor (/api/seguridad/confirmar-pago-servidor)' },
                    { riesgo: 'Manipular evaluaciones', proteccion: 'Validación de respuestas y notas en backend (/api/seguridad/evaluar-examen)' },
                    { riesgo: 'Subir archivos maliciosos', proteccion: 'Validación de extensión, contenido y tamaño (/api/seguridad/validar-archivo)' }
                  ].map((item, idx) => (
                    <div key={idx} style={{ background: '#161f33', border: '1px solid #334155', borderRadius: '12px', padding: '14px' }}>
                      <div style={{ fontSize: '11px', color: '#f87171', fontWeight: 'bold', marginBottom: '4px' }}>Riesgo Mitigado: {item.riesgo}</div>
                      <div style={{ fontSize: '13px', color: '#34d399', fontWeight: 'bold' }}>✓ {item.proteccion}</div>
                    </div>
                  ))}
                </div>

                {infoTokenPdf && (
                  <div style={{ marginTop: '16px', background: '#161f33', padding: '12px 16px', borderRadius: '10px', borderLeft: '4px solid #38bdf8', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', fontSize: '12px' }}>
                    <div>
                      <strong style={{ color: '#38bdf8' }}>Último Token Temporal PDF Generado:</strong> {infoTokenPdf.titulo} | <code>{infoTokenPdf.token.slice(0, 16)}...</code> (Expira: {infoTokenPdf.expira})
                    </div>
                    <a href={infoTokenPdf.endpoint} target="_blank" rel="noreferrer" style={{ background: '#10b981', color: '#fff', padding: '6px 12px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
                      Auditar Token PDF ↗
                    </a>
                  </div>
                )}

                {notasServidor.length > 0 && (
                  <div style={{ marginTop: '16px', background: '#161f33', padding: '14px', borderRadius: '10px', border: '1px solid #334155' }}>
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#38bdf8' }}>📊 Registro de Evaluaciones Calificadas en Servidor:</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {notasServidor.slice(0, 8).map((n, i) => (
                        <span key={i} style={{ background: '#0f172a', border: '1px solid #334155', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', color: '#e2e8f0' }}>
                          @{n.usuario_alumno} • Curso #{n.curso_id} ➔ <strong style={{ color: n.nota >= 14 ? '#34d399' : '#f87171' }}>Nota: {n.nota}/20</strong> ({n.correctas}/{n.total_preguntas})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {archivosSegurosLista.length > 0 && (
                  <div style={{ marginTop: '16px', background: '#161f33', padding: '14px', borderRadius: '10px', border: '1px solid #334155' }}>
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#38bdf8' }}>📎 Archivos Entregados y Verificados (SHA-256):</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {archivosSegurosLista.slice(0, 6).map((a, i) => (
                        <span key={i} style={{ background: '#0f172a', border: '1px solid #334155', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', color: '#e2e8f0' }}>
                          @{a.usuario} • {a.nombre_archivo} ({(a.tamano_bytes / 1024).toFixed(1)} KB)
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECCIÓN 6: GESTIÓN DE USUARIOS, MATRÍCULAS Y ÓRDENES (EXCLUSIVO ADMIN)    */}
        {/* ========================================================================= */}
        {esAdmin && (
          <div ref={seccionUsuariosRef} style={{ width: '100%', scrollMarginTop: '90px' }}>
            <div className="dashboard-container">
              <div style={{ borderBottom: '2px solid #cbd5e1', paddingBottom: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <h2 style={{ fontSize: '22px', color: '#0f172a', margin: 0, fontWeight: '800' }}>GESTIÓN DE PERFILES, MATRÍCULAS Y CONFIRMACIÓN DE PAGOS (SOLO ADMIN)</h2>
                <button onClick={abrirModalCrearUsuario} style={{ background: '#2563eb', color: '#fff', padding: '10px 18px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>+ Nuevo Usuario en BD</button>
              </div>

              {/* CONFIRMACIÓN DE ÓRDENES DE COMPRA EN SERVIDOR */}
              {ordenesServidor.length > 0 && (
                <div style={{ background: '#fff', padding: '18px', borderRadius: '12px', border: '1px solid #cbd5e1', marginBottom: '24px' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '15px', color: '#0f172a' }}>💳 Órdenes de Compra Registradas en Servidor:</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {ordenesServidor.slice(0, 6).map(ord => (
                      <div key={ord.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', flexWrap: 'wrap', gap: '10px', fontSize: '12px' }}>
                        <div>
                          <strong>Código:</strong> <code>{ord.codigo_orden}</code> | <strong>Cliente:</strong> {ord.nombre_cliente} (@{ord.usuario_cliente}) | <strong>Total Servidor:</strong> <span style={{ color: '#059669', fontWeight: 'bold' }}>S/ {Number(ord.total_validado).toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ padding: '4px 8px', borderRadius: '6px', fontWeight: 'bold', background: ord.estado_pago === 'pagado_verificado' ? '#dcfce7' : '#fef3c7', color: ord.estado_pago === 'pagado_verificado' ? '#166534' : '#92400e' }}>
                            {ord.estado_pago}
                          </span>
                          {ord.estado_pago !== 'pagado_verificado' && (
                            <button onClick={() => confirmarPagoOrdenEnServidor(ord.codigo_orden)} style={{ background: '#059669', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '11px' }}>
                              ✓ Confirmar Pago en Servidor
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleAsignarCursoAlumno} style={{ background: '#fff', padding: '18px', borderRadius: '12px', border: '1px solid #cbd5e1', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 'min(200px, 100%)' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>Estudiante:</label>
                  <select value={alumnoSeleccionadoMatricula} onChange={e => setAlumnoSeleccionadoMatricula(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    <option value="">-- Seleccionar alumno --</option>
                    {listaUsuarios.filter(u => u.rol === 'alumno').map(u => (
                      <option key={u.id || u.usuario} value={u.usuario}>{u.nombres} (@{u.usuario})</option>
                    ))}
                  </select>
                </div>
                <div style={{ flex: 2, minWidth: 'min(240px, 100%)' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>Curso a asignar:</label>
                  <select value={cursoSeleccionadoMatricula} onChange={e => setCursoSeleccionadoMatricula(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    {cursosCatalogo.map(c => <option key={c.id} value={c.id}>{c.titulo}</option>)}
                  </select>
                </div>
                <button type="submit" className="psm-matricula-submit" style={{ background: '#059669', color: '#fff', border: 'none', padding: '11px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>+ Matricular Estudiante</button>
              </form>

              <div className="psm-scroll-hint">↔ Desliza horizontalmente la tabla para ver todas las columnas y acciones</div>
              <div className="table-responsive-wrapper">
                <table style={{ width: '100%', minWidth: '720px', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '13px' }}>
                      <th style={{ padding: '14px' }}>Usuario</th>
                      <th style={{ padding: '14px' }}>Nombres</th>
                      <th style={{ padding: '14px' }}>Rol</th>
                      <th style={{ padding: '14px' }}>Cursos Matriculados</th>
                      <th style={{ padding: '14px' }}>Estado</th>
                      <th style={{ padding: '14px', textAlign: 'right' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listaUsuarios.map(u => {
                      const cursosDelAlumno = matriculas.filter(m => m.usuario_alumno === u.usuario).map(m => cursosCatalogo.find(c => Number(c.id) === Number(m.curso_id))).filter(Boolean);
                      return (
                        <tr key={u.id || u.usuario} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '13px', color: '#1e293b' }}>
                          <td style={{ padding: '14px', fontWeight: 'bold' }}>{u.usuario}</td>
                          <td style={{ padding: '14px' }}>{u.nombres}</td>
                          <td style={{ padding: '14px', textTransform: 'uppercase', fontSize: '11px', fontWeight: 'bold', color: '#2563eb' }}>{u.rol}</td>
                          <td style={{ padding: '14px' }}>
                            {u.rol !== 'alumno' ? <span style={{ color: '#94a3b8', fontSize: '12px' }}>Gestión / Docencia</span> : cursosDelAlumno.length === 0 ? <span style={{ color: '#94a3b8', fontSize: '12px' }}>Sin cursos asignados</span> : (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                {cursosDelAlumno.map(c => (
                                  <span key={c.id} style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    {c.titulo}
                                    <button onClick={() => handleQuitarCursoAlumno(u.usuario, c.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold', padding: 0 }}>✕</button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '14px' }}>{u.estado}</td>
                          <td style={{ padding: '14px', textAlign: 'right', display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                            <button onClick={() => abrirModalEditarUsuario(u)} style={{ background: '#e2e8f0', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>Editar</button>
                            <button onClick={() => toggleEstadoUsuario(u.id, u.estado)} style={{ background: u.estado === 'activo' ? '#fee2e2' : '#dcfce7', color: u.estado === 'activo' ? '#991b1b' : '#166534', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>{u.estado === 'activo' ? 'Desactivar' : 'Activar'}</button>
                            <button onClick={() => { setUserToReset(u); setModalResetPass(true); }} style={{ background: '#fef3c7', color: '#b45309', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>Clave</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL DE EVALUACIÓN PARA ESTUDIANTES */}
      {modalEvaluacionCurso && (
        <div className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div className="psm-modal-card" style={{ background: '#fff', width: '100%', maxWidth: '580px', padding: '26px', borderRadius: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, color: '#0f172a', fontSize: 'clamp(16px, 3vw, 19px)' }}>📝 Evaluación Académica: {modalEvaluacionCurso.titulo}</h3>
              <button onClick={() => setModalEvaluacionCurso(null)} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', flexShrink: 0 }}>Cerrar ✕</button>
            </div>
            <p style={{ fontSize: '12px', color: '#475569', margin: '0 0 16px 0' }}>
              Selecciona la alternativa correcta para cada pregunta y envía tu evaluación para obtener tu calificación oficial.
            </p>
            <form onSubmit={enviarEvaluacionAlServidor} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {preguntasExamen.length === 0 ? (
                <div style={{ background: '#f8fafc', padding: '18px', borderRadius: '10px', border: '1px solid #cbd5e1', textAlign: 'center', color: '#475569', fontSize: '13px' }}>
                  ⏳ Cargando banco de preguntas desde el servidor...
                </div>
              ) : (
                preguntasExamen.map(preg => (
                  <div key={preg.id} style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
                    <strong style={{ display: 'block', fontSize: '13px', color: '#0f172a', marginBottom: '10px' }}>{preg.pregunta}</strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {preg.opciones.map(op => (
                        <label key={op.id} style={{ fontSize: '13px', color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="radio"
                            name={preg.id}
                            value={op.id}
                            checked={respuestasExamen[preg.id] === op.id}
                            onChange={() => setRespuestasExamen({ ...respuestasExamen, [preg.id]: op.id })}
                            required
                          />
                          <span><strong>{op.id})</strong> {op.texto}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))
              )}

              {resultadoExamenServidor && (
                <div style={{ padding: '14px', borderRadius: '10px', background: resultadoExamenServidor.aprobado ? '#dcfce7' : '#fee2e2', color: resultadoExamenServidor.aprobado ? '#166534' : '#991b1b', fontWeight: 'bold', fontSize: '13px' }}>
                  Calificación obtenida: {resultadoExamenServidor.nota}/20 ({resultadoExamenServidor.correctas} de {resultadoExamenServidor.total} respuestas correctas)
                </div>
              )}

              <button
                type="submit"
                disabled={preguntasExamen.length === 0}
                style={{ background: preguntasExamen.length === 0 ? '#94a3b8' : '#2563eb', color: '#fff', padding: '12px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: preguntasExamen.length === 0 ? 'not-allowed' : 'pointer' }}
              >
                Finalizar y Enviar Evaluación
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE SUBIDA DE ARCHIVO PARA ESTUDIANTES */}
      {modalSubirArchivoCurso && (
        <div className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div className="psm-modal-card" style={{ background: '#fff', width: '100%', maxWidth: '500px', padding: '26px', borderRadius: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, color: '#0f172a', fontSize: 'clamp(16px, 3vw, 19px)' }}>📎 Entregar Informe: {modalSubirArchivoCurso.titulo}</h3>
              <button onClick={() => setModalSubirArchivoCurso(null)} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', flexShrink: 0 }}>Cerrar ✕</button>
            </div>
            <p style={{ fontSize: '12px', color: '#475569', lineHeight: '1.5' }}>
              Formatos permitidos: <strong>.pdf, .docx, .zip, .ino, .py, .cpp, .png, .jpg</strong> (Tamaño máximo: 5 MB).
            </p>
            <form onSubmit={enviarArchivoAlServidor} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
              <input type="file" onChange={handleSeleccionarArchivo} required style={{ padding: '10px', border: '1px dashed #2563eb', borderRadius: '8px', background: '#f8fafc' }} />
              {estadoValidacionArchivo && (
                <div style={{
                  padding: '12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  whiteSpace: 'pre-line',
                  background: estadoValidacionArchivo.tipo === 'exito' ? '#dcfce7' : estadoValidacionArchivo.tipo === 'error' ? '#fee2e2' : '#e0f2fe',
                  color: estadoValidacionArchivo.tipo === 'exito' ? '#166534' : estadoValidacionArchivo.tipo === 'error' ? '#991b1b' : '#0369a1'
                }}>
                  {estadoValidacionArchivo.texto}
                </div>
              )}
              <button type="submit" style={{ background: '#2563eb', color: '#fff', padding: '12px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                Enviar Archivo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE NUEVO CURSO (ADMIN Y DOCENTE) */}
      {modalNuevoCurso && (
        <div role="dialog" aria-modal="true" aria-label="Añadir Nuevo Curso" className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.65)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div className="psm-modal-card" style={{ background: '#fff', width: '100%', maxWidth: '520px', padding: '25px', borderRadius: '14px' }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#0f172a' }}>Añadir Nuevo Curso</h3>
            {errorCursoForm && (
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold', marginBottom: '12px' }}>
                ⚠️ {errorCursoForm}
              </div>
            )}
            <form onSubmit={handleCrearCursoBD} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Título del curso" value={nuevoCursoForm.titulo} onChange={e => setNuevoCursoForm({...nuevoCursoForm, titulo: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%' }} />
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input type="text" placeholder="Categoría" value={nuevoCursoForm.categoria} onChange={e => setNuevoCursoForm({...nuevoCursoForm, categoria: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', flex: 1, minWidth: 'min(160px, 100%)' }} />
                <input type="number" placeholder="Precio (S/)" value={nuevoCursoForm.precio} onChange={e => setNuevoCursoForm({...nuevoCursoForm, precio: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', flex: 1, minWidth: 'min(140px, 100%)' }} />
              </div>
              <textarea rows="2" placeholder="Descripción breve" value={nuevoCursoForm.descripcion} onChange={e => setNuevoCursoForm({...nuevoCursoForm, descripcion: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%' }} />
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <select value={nuevoCursoForm.tipo} onChange={e => setNuevoCursoForm({...nuevoCursoForm, tipo: e.target.value})} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', flex: 1, minWidth: 'min(140px, 100%)' }}>
                  <option value="Virtual">Virtual</option>
                  <option value="Presencial">Presencial</option>
                </select>
                <input type="text" placeholder="Horario" value={nuevoCursoForm.horario} onChange={e => setNuevoCursoForm({...nuevoCursoForm, horario: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', flex: 1, minWidth: 'min(160px, 100%)' }} />
              </div>
              <input type="text" placeholder="Instructor" value={nuevoCursoForm.instructor} onChange={e => setNuevoCursoForm({...nuevoCursoForm, instructor: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%' }} />
              <input type="text" placeholder="URL de Imagen (opcional)" value={nuevoCursoForm.imagen_url} onChange={e => setNuevoCursoForm({...nuevoCursoForm, imagen_url: e.target.value})} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%' }} />
              <textarea rows="3" placeholder="Temario (un módulo por línea)" value={nuevoCursoForm.temarioTexto} onChange={e => setNuevoCursoForm({...nuevoCursoForm, temarioTexto: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%' }} />
              <button type="submit" disabled={guardandoCurso} style={{ background: '#2563eb', color: '#fff', padding: '12px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: guardandoCurso ? 'wait' : 'pointer', marginTop: '10px' }}>
                {guardandoCurso ? 'Guardando Curso...' : 'Guardar Curso'}
              </button>
              <button type="button" onClick={() => setModalNuevoCurso(false)} style={{ background: '#e2e8f0', padding: '12px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Cancelar</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE NUEVO LIBRO PDF (ADMIN Y DOCENTE - RENDERIZADO EN PC Y CELULAR) */}
      {modalNuevoLibro && (
        <div role="dialog" aria-modal="true" aria-label="Añadir Nuevo Libro PDF" className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.65)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div className="psm-modal-card" style={{ background: '#fff', width: '100%', maxWidth: '520px', padding: '25px', borderRadius: '14px' }}>
            <h3 style={{ margin: '0 0 6px 0', color: '#0f172a' }}>📚 Añadir Nuevo Libro PDF</h3>
            <p style={{ margin: '0 0 14px 0', fontSize: '12px', color: '#64748b' }}>
              Sube un documento PDF desde tu PC o celular (o ingresa una URL) para renderizarlo en el visor interactivo compatible con celulares.
            </p>
            {errorLibroForm && (
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold', marginBottom: '12px' }}>
                ⚠️ {errorLibroForm}
              </div>
            )}
            <form onSubmit={handleCrearLibroBD} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="Título del libro o manual técnico"
                value={nuevoLibroForm.titulo}
                onChange={e => setNuevoLibroForm({ ...nuevoLibroForm, titulo: e.target.value })}
                required
                style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder="Autor / Docente"
                  value={nuevoLibroForm.autor}
                  onChange={e => setNuevoLibroForm({ ...nuevoLibroForm, autor: e.target.value })}
                  required
                  style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', flex: 1, minWidth: '170px' }}
                />
                <select
                  value={nuevoLibroForm.categoria}
                  onChange={e => setNuevoLibroForm({ ...nuevoLibroForm, categoria: e.target.value })}
                  style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', flex: 1, minWidth: '150px' }}
                >
                  <option value="mecatronica">Mecatrónica</option>
                  <option value="ingenieria">Ingeniería</option>
                  <option value="programacion">Programación</option>
                  <option value="automatizacion">Automatización y PLC</option>
                  <option value="robotica">Robótica</option>
                  <option value="electronica">Electrónica</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="Módulo o especialidad (ej: Sistemas de Control y PLC)"
                value={nuevoLibroForm.modulo}
                onChange={e => setNuevoLibroForm({ ...nuevoLibroForm, modulo: e.target.value })}
                style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
              <textarea
                rows="2"
                placeholder="Descripción breve del contenido (opcional)"
                value={nuevoLibroForm.descripcion}
                onChange={e => setNuevoLibroForm({ ...nuevoLibroForm, descripcion: e.target.value })}
                style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />

              <div style={{ background: '#f8fafc', border: '1px dashed #2563eb', borderRadius: '8px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#0f172a' }}>
                  📄 Archivo PDF (recomendado, hasta 20 MB):
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  aria-label="Seleccionar archivo PDF"
                  onChange={(e) => {
                    const file = e.target.files && e.target.files[0];
                    setArchivoPdfNuevoLibro(file || null);
                    setErrorLibroForm('');
                  }}
                  style={{ fontSize: '12px' }}
                />
                {archivoPdfNuevoLibro && (
                  <span style={{ fontSize: '11px', color: '#059669', fontWeight: 'bold' }}>
                    ✓ Seleccionado: {archivoPdfNuevoLibro.name} ({(archivoPdfNuevoLibro.size / 1024).toFixed(1)} KB)
                  </span>
                )}
                <span style={{ fontSize: '11px', color: '#64748b' }}>O pega una URL directa de PDF:</span>
                <input
                  type="text"
                  placeholder="Ej: /manual_plc.pdf o https://..."
                  value={nuevoLibroForm.pdfUrl}
                  onChange={e => setNuevoLibroForm({ ...nuevoLibroForm, pdfUrl: e.target.value })}
                  style={{ padding: '9px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#334155' }}>
                  🖼️ Portada del libro (URL o subir imagen opcional):
                </label>
                <input
                  type="text"
                  placeholder="URL de imagen de portada (opcional)"
                  value={nuevoLibroForm.portada.startsWith('data:') ? '' : nuevoLibroForm.portada}
                  onChange={e => {
                    setPortadaPreviewNuevoLibro('');
                    setNuevoLibroForm({ ...nuevoLibroForm, portada: e.target.value });
                  }}
                  style={{ padding: '9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
                <input
                  type="file"
                  accept="image/*"
                  aria-label="Subir portada de libro"
                  onChange={handleSeleccionarPortadaLibro}
                  style={{ fontSize: '12px' }}
                />
                {portadaPreviewNuevoLibro && (
                  <img src={portadaPreviewNuevoLibro} alt="Vista previa portada" style={{ width: '90px', height: '65px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                )}
              </div>

              <button type="submit" disabled={guardandoLibro} style={{ background: '#2563eb', color: '#fff', padding: '12px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: guardandoLibro ? 'wait' : 'pointer', marginTop: '6px' }}>
                {guardandoLibro ? 'Guardando y preparando PDF...' : 'Guardar Libro en Biblioteca'}
              </button>
              <button type="button" onClick={() => setModalNuevoLibro(false)} style={{ background: '#e2e8f0', padding: '12px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Cancelar</button>
            </form>
          </div>
        </div>
      )}

      {/* VISOR FLIPBOOK 3D */}
      {libroSeleccionado && (
        <PdfFlipbook
          pdfUrl={typeof libroSeleccionado === 'string' ? libroSeleccionado : libroSeleccionado.pdfUrl}
          pdfData={typeof libroSeleccionado === 'object' ? libroSeleccionado.pdfData : null}
          tituloLibro={typeof libroSeleccionado === 'object' ? libroSeleccionado.titulo : ''}
          alCerrar={() => setLibroSeleccionado(null)}
        />
      )}

      {/* MODAL DETALLES DE LABORATORIO PRESENCIAL */}
      {laboratorioSeleccionado && (
        <div role="dialog" aria-modal="true" aria-label={`Sede presencial: ${laboratorioSeleccionado.titulo}`} onClick={() => setLaboratorioSeleccionado(null)} className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div onClick={e => e.stopPropagation()} className="psm-modal-card" style={{ background: '#fff', maxWidth: '640px', width: '100%', padding: '24px', borderRadius: '16px', boxShadow: '0 25px 50px rgba(0,0,0,0.4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '14px' }}>
              <div>
                <span style={{ display: 'inline-block', background: '#dcfce7', color: '#166534', padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 'bold', marginBottom: '6px' }}>
                  LABORATORIO PRESENCIAL
                </span>
                <h3 style={{ margin: 0, color: '#0f172a', fontSize: '19px' }}>{laboratorioSeleccionado.titulo}</h3>
              </div>
              <button type="button" onClick={() => setLaboratorioSeleccionado(null)} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', flexShrink: 0 }}>Cerrar ✕</button>
            </div>
            <img
              src={laboratorioSeleccionado.ubicacionImg || laboratorioSeleccionado.imagen_url || DEFAULT_CURSO_IMG}
              alt={laboratorioSeleccionado.titulo}
              onError={(e) => {
                if (e.currentTarget.src !== DEFAULT_CURSO_IMG) e.currentTarget.src = DEFAULT_CURSO_IMG;
              }}
              style={{ width: '100%', height: '210px', objectFit: 'cover', borderRadius: '10px', marginBottom: '14px' }}
            />
            <p style={{ color: '#475569', fontSize: '14px', lineHeight: '1.55', margin: '0 0 14px 0' }}>{laboratorioSeleccionado.descripcion}</p>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#1e293b', marginBottom: '16px' }}>
              <div><strong>📍 Sede Física:</strong> {laboratorioSeleccionado.enlaceSede || GBP_DATOS_REALES.direccion}</div>
              <div><strong>🕒 Horario:</strong> {laboratorioSeleccionado.horario || 'Por definir'}</div>
              <div><strong>👨‍🏫 Docente:</strong> {laboratorioSeleccionado.instructor || 'Staff Académico'}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(GBP_DATOS_REALES.direccion)}`}
                target="_blank"
                rel="noreferrer"
                style={{ background: '#059669', color: '#fff', textDecoration: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px' }}
              >
                📍 Ver Ubicación en Google Maps ↗
              </a>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMAR PAGO DE ORDEN (REEMPLAZA prompt() NATIVO) */}
      {ordenPendienteConfirmar && (
        <div role="dialog" aria-modal="true" aria-label="Confirmar pago de orden" onClick={() => setOrdenPendienteConfirmar(null)} className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.72)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div onClick={e => e.stopPropagation()} className="psm-modal-card" style={{ background: '#fff', width: '100%', maxWidth: '420px', padding: '24px', borderRadius: '14px', boxShadow: '0 20px 45px rgba(0,0,0,0.35)' }}>
            <h3 style={{ margin: '0 0 8px 0', color: '#0f172a' }}>Confirmar Pago de Orden</h3>
            <p style={{ fontSize: '13px', color: '#475569', margin: '0 0 14px 0' }}>
              Ingresa el usuario del alumno para activar su matrícula en la orden <strong>{ordenPendienteConfirmar}</strong>:
            </p>
            <form onSubmit={ejecutarConfirmacionPagoOrden} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                value={alumnoOrdenInput}
                onChange={e => setAlumnoOrdenInput(e.target.value)}
                placeholder="Usuario del alumno (ej: dflores)"
                required
                style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px' }}
              />
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="submit" style={{ flex: 1, minWidth: '140px', background: '#059669', color: '#fff', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                  ✓ Confirmar y Matricular
                </button>
                <button type="button" onClick={() => setOrdenPendienteConfirmar(null)} style={{ flex: 1, minWidth: '100px', background: '#e2e8f0', border: 'none', padding: '10px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CREAR / EDITAR USUARIO EN BD */}
      {modalUsuario && (
        <div className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div className="psm-modal-card" style={{ background: '#fff', width: '100%', maxWidth: '440px', padding: '25px', borderRadius: '12px' }}>
            <h3 style={{ margin: '0 0 15px 0' }}>{modoEdicion ? 'Editar Usuario' : 'Registrar Nuevo Usuario en BD'}</h3>
            {mensajeUserMsg && <p style={{ color: '#ef4444', fontSize: '13px', marginBottom: '12px', fontWeight: 'bold' }}>{mensajeUserMsg}</p>}
            <form onSubmit={handleGuardarUsuario} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <input type="text" disabled={modoEdicion} placeholder="Nombre de Usuario (ej: mgarcia)" value={usuarioForm.usuario} onChange={e => setUsuarioForm({...usuarioForm, usuario: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: modoEdicion ? '#f1f5f9' : '#fff' }} />
              {!modoEdicion && (
                <input type="password" placeholder="Asigna una contraseña" value={usuarioForm.password} onChange={e => setUsuarioForm({...usuarioForm, password: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              )}
              <input type="text" placeholder="Nombres completos" value={usuarioForm.nombres} onChange={e => setUsuarioForm({...usuarioForm, nombres: e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              <select value={usuarioForm.rol} onChange={e => setUsuarioForm({...usuarioForm, rol: e.target.value})} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                <option value="alumno">Alumno</option>
                <option value="docente">Docente</option>
                <option value="admin">Administrador (admin)</option>
              </select>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{ flex: 1, background: '#2563eb', color: '#fff', padding: '10px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Guardar en BD</button>
                <button type="button" onClick={() => setModalUsuario(false)} style={{ flex: 1, background: '#e2e8f0', padding: '10px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL RESET PASSWORD EN BD */}
      {modalResetPass && (
        <div className="psm-modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div className="psm-modal-card" style={{ background: '#fff', width: '100%', maxWidth: '390px', padding: '25px', borderRadius: '12px' }}>
            <h3 style={{ margin: '0 0 8px 0' }}>Restablecer Clave</h3>
            <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '15px' }}>Nueva clave para <strong>{userToReset.usuario}</strong>:</p>
            <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <input type="password" value={newPasswordInput} onChange={e => setNewPasswordInput(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{ flex: 1, background: '#d97706', color: '#fff', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Actualizar</button>
                <button type="button" onClick={() => setModalResetPass(false)} style={{ flex: 1, background: '#e2e8f0', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VISOR EJECUTIVO INTEGRADO DE SITEMAP.XML, ROBOTS.TXT Y SCHEMA JSON-LD */}
      {renderModalArchivoTecnico()}
      {renderToastAviso()}
    </div>
  );
}
