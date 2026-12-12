import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeCourses,
  mergeBooks,
  validateCourseForm,
  validateBookForm,
  computeFlipbookLayout,
  isSafeMediaUrl
} from './catalogoStorage.js';

const SAMPLE_BASE_COURSES = [
  {
    id: 1,
    titulo: 'Robótica Industrial',
    categoria: 'Robótica',
    descripcion: 'Curso base de robótica.',
    precio: 120,
    tipo: 'Virtual',
    horario: 'Martes y Jueves - 7:00 PM',
    instructor: 'Ing. Fabrizio Barzola',
    estado: 'activo'
  },
  {
    id: 2,
    titulo: 'Diseño Electrónico',
    categoria: 'Electrónica',
    descripcion: 'Curso presencial.',
    precio: 95,
    tipo: 'Presencial',
    horario: 'Viernes - 7:00 PM',
    instructor: 'Ing. Carlos Mendoza',
    estado: 'activo'
  }
];

test('mergeCourses keeps newly added local courses even when backend DB does not return them', () => {
  const localAdded = [
    {
      id: 1700000001,
      titulo: 'Control PID Avanzado con ESP32',
      categoria: 'Sistemas Embebidos',
      descripcion: 'Implementación de lazos cerrados PID.',
      precio: 130,
      tipo: 'Virtual',
      horario: 'Lunes y Miércoles - 7:00 PM',
      instructor: 'Ing. Carlos Mendoza',
      estado: 'activo'
    }
  ];

  // Simulate DB returning legacy schema rows (without tipo/horario/estado)
  const dbRowsLegacy = [
    { id: 1, titulo: 'Robótica Industrial', categoria: 'Robótica', descripcion: 'Curso base de robótica.', precio: 120 }
  ];

  const merged = mergeCourses({
    baseCourses: SAMPLE_BASE_COURSES,
    dbCourses: dbRowsLegacy,
    localCourses: localAdded,
    statusOverrides: { '2': 'inactivo' }
  });

  assert.equal(merged.length, 3);
  const robotica = merged.find((c) => c.id === 1);
  assert.equal(robotica.tipo, 'Virtual');
  assert.equal(robotica.horario, 'Martes y Jueves - 7:00 PM');

  const electronica = merged.find((c) => c.id === 2);
  assert.equal(electronica.estado, 'inactivo');

  const nuevo = merged.find((c) => c.titulo === 'Control PID Avanzado con ESP32');
  assert.ok(nuevo, 'Newly added course must remain persisted after reload');
  assert.equal(nuevo.precio, 130);
  assert.equal(nuevo.esPersonalizado, true);
});

test('mergeCourses deduplicates when a locally added course is also persisted in DB', () => {
  const localAdded = [
    {
      id: 1700000099,
      titulo: 'Internet de las Cosas Industrial',
      categoria: 'Automatización',
      descripcion: 'Protocolos MQTT y OPC-UA.',
      precio: 145,
      tipo: 'Presencial',
      horario: 'Sábados - 10:00 AM',
      instructor: 'Ing. Luis Alvarado'
    }
  ];
  const dbRows = [
    {
      id: 11,
      titulo: 'Internet de las Cosas Industrial',
      categoria: 'Automatización',
      descripcion: 'Protocolos MQTT y OPC-UA.',
      precio: 145
    }
  ];

  const merged = mergeCourses({
    baseCourses: SAMPLE_BASE_COURSES,
    dbCourses: dbRows,
    localCourses: localAdded
  });

  const matches = merged.filter((c) => c.titulo === 'Internet de las Cosas Industrial');
  assert.equal(matches.length, 1);
  assert.equal(matches[0].tipo, 'Presencial');
});

test('mergeCourses does NOT overwrite base course #1 when empty DB auto-increment inserts a new course with id=1', () => {
  const dbRows = [
    {
      id: 1,
      titulo: 'Control PID Avanzado con ESP32',
      categoria: 'Sistemas Embebidos',
      descripcion: 'Lazos de control PID.',
      precio: 135,
      tipo: 'Virtual'
    }
  ];

  const merged = mergeCourses({
    baseCourses: SAMPLE_BASE_COURSES,
    dbCourses: dbRows,
    localCourses: []
  });

  assert.equal(merged.length, 3, 'Both base course #1 and new DB course id=1 must coexist');
  assert.ok(merged.some((c) => c.titulo === 'Robótica Industrial'), 'Base course #1 must remain intact');
  const nuevo = merged.find((c) => c.titulo === 'Control PID Avanzado con ESP32');
  assert.ok(nuevo, 'New DB course must appear');
  assert.equal(nuevo.dbId, 1);
  assert.notEqual(nuevo.id, 1);
  assert.equal(nuevo.esPersonalizado, true);
});

test('mergeBooks preserves custom books added by admin or docentes and filters deleted IDs', () => {
  const baseBooks = [
    { id: 1, titulo: 'Manual TIA Portal', autor: 'Ing. Carlos Mendoza', categoria: 'ingenieria', pdfUrl: '/manual_plc.pdf' }
  ];
  const localBooks = [
    {
      id: 1700000200,
      titulo: 'Guía de Sensores Industriales',
      autor: 'Ing. Carlos Mendoza',
      categoria: 'automatizacion',
      pdfStorageKey: 'pdf_libro_1700000200',
      esPersonalizado: true
    }
  ];

  const merged = mergeBooks({ baseBooks, dbBooks: [], localBooks, deletedIds: [] });
  assert.equal(merged.length, 2);
  assert.equal(merged[1].pdfStorageKey, 'pdf_libro_1700000200');

  const afterDelete = mergeBooks({ baseBooks, dbBooks: [], localBooks, deletedIds: [1700000200] });
  assert.equal(afterDelete.length, 1);
});

test('mergeBooks does NOT overwrite base book #1 when empty DB auto-increment inserts a new book with id=1', () => {
  const baseBooks = [
    { id: 1, titulo: 'Manual TIA Portal', autor: 'Ing. Carlos Mendoza', categoria: 'ingenieria', pdfUrl: '/manual_plc.pdf' }
  ];
  const dbBooks = [
    { id: 1, titulo: 'Guía de Sensores Industriales 4.0', autor: 'Ing. Carlos Mendoza', categoria: 'mecatronica', pdfUrl: '' }
  ];
  const localBooks = [
    {
      id: 200001,
      dbId: 1,
      titulo: 'Guía de Sensores Industriales 4.0',
      autor: 'Ing. Carlos Mendoza',
      categoria: 'mecatronica',
      pdfStorageKey: 'pdf_libro_200001',
      esPersonalizado: true
    }
  ];

  const merged = mergeBooks({ baseBooks, dbBooks, localBooks, deletedIds: [] });
  assert.equal(merged.length, 2, 'Base book #1 and new DB book id=1 must both exist');
  assert.ok(merged.some((b) => b.titulo === 'Manual TIA Portal'), 'Base book #1 must stay intact');
  const nuevo = merged.find((b) => b.titulo === 'Guía de Sensores Industriales 4.0');
  assert.ok(nuevo, 'Custom book must exist');
  assert.equal(nuevo.pdfStorageKey, 'pdf_libro_200001', 'Local IndexedDB key must be preserved');
  assert.notEqual(nuevo.id, 1);
});

test('validateCourseForm and validateBookForm enforce required inputs and block unsafe URLs', () => {
  assert.equal(validateCourseForm({ titulo: '', categoria: 'Robótica', descripcion: 'Desc', precio: 100 }).valid, false);
  assert.equal(
    validateCourseForm({
      titulo: 'Curso Seguro',
      categoria: 'Robótica',
      descripcion: 'Descripción válida',
      precio: 100,
      imagen_url: 'javascript:alert(1)'
    }).valid,
    false
  );
  assert.equal(
    validateCourseForm({
      titulo: 'Curso Seguro',
      categoria: 'Robótica',
      descripcion: 'Descripción válida',
      precio: 100,
      imagen_url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600'
    }).valid,
    true
  );

  assert.equal(validateBookForm({ titulo: 'Libro', autor: 'Docente', pdfUrl: '', pdfFile: null }).valid, false);
  assert.equal(
    validateBookForm({ titulo: 'Libro Malo', autor: 'Docente', pdfUrl: 'javascript:evil()', pdfFile: null }).valid,
    false
  );
  assert.equal(
    validateBookForm({
      titulo: 'Libro PDF Local',
      autor: 'Ing. Carlos',
      pdfUrl: '',
      pdfFile: { name: 'guia_plc.pdf', type: 'application/pdf', size: 1024 * 500 }
    }).valid,
    true
  );
  assert.equal(isSafeMediaUrl('data:application/pdf;base64,JVBERi0='), true);
  assert.equal(isSafeMediaUrl('javascript:void(0)'), false);
});

test('computeFlipbookLayout switches to single-page mobile portrait mode on phones and 2-page spread on desktop', () => {
  const mobile = computeFlipbookLayout(390, 844);
  assert.equal(mobile.isMobile, true);
  assert.equal(mobile.usePortrait, true);
  assert.ok(mobile.pageWidth <= 360, `Expected mobile pageWidth <= 360, got ${mobile.pageWidth}`);
  assert.equal(mobile.defaultViewMode, 'scroll');

  const desktop = computeFlipbookLayout(1440, 900);
  assert.equal(desktop.isMobile, false);
  assert.equal(desktop.usePortrait, false);
  assert.equal(desktop.defaultViewMode, 'flipbook');
});
