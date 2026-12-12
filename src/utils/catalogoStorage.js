export const STORAGE_KEY_CURSOS_LOCAL = 'psm_cursos_personalizados_v1';
export const STORAGE_KEY_CURSOS_ESTADOS = 'psm_cursos_estados_v1';
export const STORAGE_KEY_CURSOS_ELIMINADOS = 'psm_cursos_eliminados_v1';
export const STORAGE_KEY_LIBROS_LOCAL = 'psm_libros_personalizados_v1';
export const STORAGE_KEY_LIBROS_ELIMINADOS = 'psm_libros_eliminados_v1';

export const DEFAULT_CURSO_IMG = 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&q=80';
export const DEFAULT_CURSO_VIDEO_DEMO = 'https://www.youtube.com/embed/fc_cA62Z1kQ';
export const DEFAULT_CURSO_VIDEO_MP4 = 'https://vjs.zencdn.net/v/oceans.mp4';
export const DEFAULT_LIBRO_PORTADA = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=600&auto=format&fit=crop';

export function isSafeMediaUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('blob:')) return true;
  if (/^data:application\/pdf(;base64)?,/i.test(trimmed)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeTemario(temario) {
  if (Array.isArray(temario)) {
    return temario.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof temario === 'string') {
    const trimmed = temario.trim();
    if (!trimmed) return ['Módulo 1: Fundamentos', 'Módulo 2: Laboratorio Práctico'];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((t) => String(t).trim()).filter(Boolean);
        }
      } catch {
        // Fallback to newline split
      }
    }
    return trimmed
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return ['Módulo 1: Fundamentos', 'Módulo 2: Laboratorio Práctico'];
}

export function normalizeCourse(raw, fallbackId) {
  const numericId = Number(raw?.id);
  const id = Number.isFinite(numericId) && numericId > 0 ? numericId : (fallbackId ?? Date.now());
  const tipoRaw = String(raw?.tipo || 'Virtual').trim();
  const tipo = tipoRaw.toLowerCase() === 'presencial' ? 'Presencial' : 'Virtual';
  const precioNum = Number(raw?.precio);

  return {
    ...raw,
    id,
    titulo: String(raw?.titulo || '').trim(),
    categoria: String(raw?.categoria || 'Ingeniería').trim(),
    descripcion: String(raw?.descripcion || '').trim(),
    precio: Number.isFinite(precioNum) && precioNum >= 0 ? precioNum : 100,
    duracion: String(raw?.duracion || '5 Semanas (20 Horas)').trim(),
    imagen_url: isSafeMediaUrl(raw?.imagen_url) ? raw.imagen_url.trim() : DEFAULT_CURSO_IMG,
    video_demo_url: isSafeMediaUrl(raw?.video_demo_url) ? raw.video_demo_url.trim() : DEFAULT_CURSO_VIDEO_DEMO,
    temario: normalizeTemario(raw?.temario),
    tipo,
    horario: String(raw?.horario || 'Martes y Jueves - 7:00 PM').trim(),
    instructor: String(raw?.instructor || 'Staff Académico').trim(),
    enlaceSede: String(raw?.enlaceSede || (tipo === 'Presencial' ? 'Sede San Miguel - Av. Federico Gallese N° 370' : 'https://zoom.us/j/9876543210')).trim(),
    videoUrl: isSafeMediaUrl(raw?.videoUrl) ? raw.videoUrl.trim() : DEFAULT_CURSO_VIDEO_MP4,
    estado: raw?.estado === 'inactivo' ? 'inactivo' : 'activo'
  };
}

export function validateCourseForm(form) {
  const titulo = String(form?.titulo || '').trim();
  const categoria = String(form?.categoria || '').trim();
  const descripcion = String(form?.descripcion || '').trim();
  const precio = Number(form?.precio);

  if (titulo.length < 3) {
    return { valid: false, error: 'Ingresa un título válido para el curso (mínimo 3 caracteres).' };
  }
  if (!categoria) {
    return { valid: false, error: 'Ingresa una categoría para el curso.' };
  }
  if (descripcion.length < 5) {
    return { valid: false, error: 'Ingresa una descripción breve del curso.' };
  }
  if (!Number.isFinite(precio) || precio < 0) {
    return { valid: false, error: 'Ingresa un precio válido.' };
  }
  if (form?.imagen_url && String(form.imagen_url).trim() && !isSafeMediaUrl(form.imagen_url)) {
    return { valid: false, error: 'La URL de la imagen debe comenzar con https://, http:// o /.' };
  }
  if (form?.video_demo_url && String(form.video_demo_url).trim() && !isSafeMediaUrl(form.video_demo_url)) {
    return { valid: false, error: 'La URL del video demo debe comenzar con https:// o http://.' };
  }
  return { valid: true, error: '' };
}

export function mergeCourses({
  baseCourses = [],
  dbCourses = [],
  localCourses = [],
  statusOverrides = {},
  deletedIds = []
}) {
  const deletedSet = new Set(deletedIds.map((id) => String(id)));
  const mergedMap = new Map();
  const titleIndex = new Map();
  const baseIds = new Set(baseCourses.map((c) => String(c.id)));

  const registerCourse = (course, { preserveExistingRichFields = false, isExternal = false } = {}) => {
    const normalized = normalizeCourse(course);
    if (!normalized.titulo) return;

    const titleKey = normalized.titulo.toLowerCase();
    const existingByTitleKey = titleIndex.get(titleKey);
    if (existingByTitleKey && mergedMap.has(existingByTitleKey)) {
      const existing = mergedMap.get(existingByTitleKey);
      if (deletedSet.has(existingByTitleKey)) return;
      mergedMap.set(existingByTitleKey, {
        ...existing,
        ...normalized,
        id: existing.id,
        dbId: course.dbId || normalized.id || existing.dbId,
        tipo: course.tipo ? normalized.tipo : existing.tipo,
        horario: course.horario ? normalized.horario : existing.horario,
        instructor: course.instructor ? normalized.instructor : existing.instructor,
        enlaceSede: course.enlaceSede ? normalized.enlaceSede : existing.enlaceSede,
        videoUrl: course.videoUrl ? normalized.videoUrl : existing.videoUrl,
        imagen_url: course.imagen_url ? normalized.imagen_url : existing.imagen_url,
        estado: course.estado || existing.estado || 'activo',
        esPersonalizado: Boolean(existing.esPersonalizado || course.esPersonalizado)
      });
      return;
    }

    let finalId = normalized.id;
    let idKey = String(finalId);

    // Avoid overwriting a base catalog course when an empty DB auto-increment starts at 1..10
    if (isExternal && baseIds.has(idKey) && mergedMap.has(idKey)) {
      const baseCourse = mergedMap.get(idKey);
      if (baseCourse.titulo.toLowerCase() !== titleKey) {
        finalId = 100000 + Number(normalized.id);
        idKey = String(finalId);
      }
    }

    if (deletedSet.has(idKey) || deletedSet.has(String(normalized.id))) return;

    const existing = mergedMap.get(idKey);
    if (existing && preserveExistingRichFields) {
      mergedMap.set(idKey, {
        ...existing,
        ...normalized,
        id: finalId,
        dbId: course.dbId || normalized.id || existing.dbId,
        tipo: course.tipo ? normalized.tipo : existing.tipo,
        horario: course.horario ? normalized.horario : existing.horario,
        instructor: course.instructor ? normalized.instructor : existing.instructor,
        enlaceSede: course.enlaceSede ? normalized.enlaceSede : existing.enlaceSede,
        videoUrl: course.videoUrl ? normalized.videoUrl : existing.videoUrl,
        imagen_url: course.imagen_url ? normalized.imagen_url : existing.imagen_url,
        estado: course.estado || existing.estado || 'activo',
        esPersonalizado: Boolean(existing.esPersonalizado || course.esPersonalizado || isExternal)
      });
    } else {
      mergedMap.set(idKey, {
        ...normalized,
        id: finalId,
        dbId: course.dbId || (isExternal ? normalized.id : undefined),
        esPersonalizado: Boolean(course.esPersonalizado || (isExternal && !baseIds.has(idKey)))
      });
    }
    titleIndex.set(titleKey, idKey);
  };

  baseCourses.forEach((c) => registerCourse(c, { isExternal: false }));

  if (Array.isArray(dbCourses)) {
    dbCourses.forEach((dbCurso) => {
      if (!dbCurso || !dbCurso.titulo) return;
      registerCourse(dbCurso, { preserveExistingRichFields: true, isExternal: true });
    });
  }

  if (Array.isArray(localCourses)) {
    localCourses.forEach((localCurso) => {
      if (!localCurso || !localCurso.titulo) return;
      registerCourse({ ...localCurso, esPersonalizado: true }, { preserveExistingRichFields: true, isExternal: true });
    });
  }

  return Array.from(mergedMap.values())
    .filter((c) => !deletedSet.has(String(c.id)))
    .map((c) => {
      const override = statusOverrides[String(c.id)];
      if (override === 'activo' || override === 'inactivo') {
        return { ...c, estado: override };
      }
      return c;
    });
}

export function normalizeBook(raw, fallbackId) {
  const numericId = Number(raw?.id);
  const id = Number.isFinite(numericId) && numericId > 0 ? numericId : (fallbackId ?? Date.now());
  const pdfUrlRaw = raw?.pdfUrl || raw?.pdf_url || raw?.archivoPdf || '';

  return {
    ...raw,
    id,
    titulo: String(raw?.titulo || '').trim(),
    autor: String(raw?.autor || 'Staff Académico').trim(),
    categoria: String(raw?.categoria || 'mecatronica').trim(),
    modulo: String(raw?.modulo || raw?.categoria || 'Biblioteca Digital').trim(),
    descripcion: String(raw?.descripcion || 'Material bibliográfico técnico de consulta en visor PDF interactivo.').trim(),
    portada: isSafeMediaUrl(raw?.portada) ? raw.portada.trim() : DEFAULT_LIBRO_PORTADA,
    pdfUrl: isSafeMediaUrl(pdfUrlRaw) ? pdfUrlRaw.trim() : '',
    pdfStorageKey: raw?.pdfStorageKey || raw?.pdf_storage_key || '',
    esPersonalizado: Boolean(raw?.esPersonalizado),
    creadoPor: String(raw?.creadoPor || raw?.creado_por || '').trim()
  };
}

export function validateBookForm({ titulo, autor, pdfUrl, pdfFile, portada }) {
  const cleanTitle = String(titulo || '').trim();
  const cleanAuthor = String(autor || '').trim();
  const cleanUrl = String(pdfUrl || '').trim();

  if (cleanTitle.length < 3) {
    return { valid: false, error: 'Ingresa el título del libro (mínimo 3 caracteres).' };
  }
  if (cleanAuthor.length < 2) {
    return { valid: false, error: 'Ingresa el nombre del autor o docente.' };
  }
  if (!pdfFile && !cleanUrl) {
    return { valid: false, error: 'Sube un archivo PDF o ingresa la URL de un documento PDF.' };
  }
  if (pdfFile) {
    const fileName = String(pdfFile.name || '').toLowerCase();
    const mimeType = String(pdfFile.type || '').toLowerCase();
    const isPdf = fileName.endsWith('.pdf') || mimeType === 'application/pdf';
    if (!isPdf) {
      return { valid: false, error: 'El archivo seleccionado debe ser un documento PDF (.pdf).' };
    }
    const maxBytes = 20 * 1024 * 1024;
    if (typeof pdfFile.size === 'number' && pdfFile.size > maxBytes) {
      return { valid: false, error: 'El archivo PDF supera el límite máximo de 20 MB.' };
    }
  }
  if (cleanUrl && !isSafeMediaUrl(cleanUrl)) {
    return { valid: false, error: 'La URL del PDF debe comenzar con https://, http:// o /.' };
  }
  if (portada && String(portada).trim() && !isSafeMediaUrl(portada)) {
    return { valid: false, error: 'La URL de portada no es válida.' };
  }
  return { valid: true, error: '' };
}

export function mergeBooks({ baseBooks = [], dbBooks = [], localBooks = [], deletedIds = [] }) {
  const deletedSet = new Set(deletedIds.map((id) => String(id)));
  const mergedMap = new Map();
  const titleIndex = new Map();
  const baseIds = new Set(baseBooks.map((b) => String(b.id)));

  const addOrMerge = (book, markCustom = false) => {
    const normalized = normalizeBook(book);
    if (!normalized.titulo) return;

    const titleKey = normalized.titulo.toLowerCase();
    const existingIdKey = titleIndex.get(titleKey);
    if (existingIdKey && mergedMap.has(existingIdKey)) {
      if (deletedSet.has(existingIdKey)) return;
      const current = mergedMap.get(existingIdKey);
      mergedMap.set(existingIdKey, {
        ...current,
        ...normalized,
        id: current.id,
        dbId: book.dbId || normalized.id || current.dbId,
        pdfUrl: normalized.pdfUrl || current.pdfUrl,
        pdfStorageKey: normalized.pdfStorageKey || current.pdfStorageKey,
        esPersonalizado: markCustom || current.esPersonalizado
      });
      return;
    }

    let finalId = normalized.id;
    let idKey = String(finalId);

    // Avoid overwriting a base library book when an empty DB auto-increment starts at 1..N
    if (markCustom && baseIds.has(idKey) && mergedMap.has(idKey)) {
      const baseBook = mergedMap.get(idKey);
      if (baseBook.titulo.toLowerCase() !== titleKey) {
        finalId = 200000 + Number(normalized.id);
        idKey = String(finalId);
      }
    }

    if (deletedSet.has(idKey) || deletedSet.has(String(normalized.id))) return;

    if (mergedMap.has(idKey)) {
      const current = mergedMap.get(idKey);
      mergedMap.set(idKey, {
        ...current,
        ...normalized,
        id: finalId,
        dbId: book.dbId || normalized.id || current.dbId,
        pdfUrl: normalized.pdfUrl || current.pdfUrl,
        pdfStorageKey: normalized.pdfStorageKey || current.pdfStorageKey,
        esPersonalizado: markCustom || current.esPersonalizado
      });
    } else {
      mergedMap.set(idKey, {
        ...normalized,
        id: finalId,
        dbId: book.dbId || (markCustom ? normalized.id : undefined),
        esPersonalizado: markCustom || normalized.esPersonalizado
      });
      titleIndex.set(titleKey, idKey);
    }
  };

  baseBooks.forEach((b) => addOrMerge(b, false));
  if (Array.isArray(dbBooks)) {
    dbBooks.forEach((b) => addOrMerge(b, true));
  }
  if (Array.isArray(localBooks)) {
    localBooks.forEach((b) => addOrMerge(b, true));
  }

  return Array.from(mergedMap.values()).filter((b) => !deletedSet.has(String(b.id)));
}

export function computeFlipbookLayout(viewportWidth = 1280, viewportHeight = 800) {
  const safeW = Math.max(320, Number(viewportWidth) || 1280);
  const safeH = Math.max(480, Number(viewportHeight) || 800);
  const isMobile = safeW <= 768;

  if (isMobile) {
    const availableW = Math.max(260, Math.min(safeW - 32, 420));
    const availableH = Math.max(340, Math.min(safeH - 210, Math.round(availableW * 1.414)));
    return {
      isMobile: true,
      usePortrait: true,
      pageWidth: Math.round(availableW),
      pageHeight: Math.round(availableH),
      renderScale: 1.6,
      defaultViewMode: 'scroll'
    };
  }

  const maxSpreadHalfW = Math.min(440, Math.floor((safeW - 120) / 2));
  const pageWidth = Math.max(300, maxSpreadHalfW);
  const pageHeight = Math.max(420, Math.min(safeH - 190, Math.round(pageWidth * 1.414)));

  return {
    isMobile: false,
    usePortrait: false,
    pageWidth,
    pageHeight,
    renderScale: 2.2,
    defaultViewMode: 'flipbook'
  };
}

export function readJsonStorage(key, fallback, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage(key, value, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
