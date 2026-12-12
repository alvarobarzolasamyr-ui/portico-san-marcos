import { useState, useEffect, useRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import * as pdfjsLib from 'pdfjs-dist';
import { computeFlipbookLayout } from '../utils/catalogoStorage';

// Configuración del worker nativo para Vite
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

function decodeBase64PdfToUint8Array(dataUrl) {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export default function PdfFlipbook({ pdfUrl, pdfData, tituloLibro, alCerrar }) {
  const [paginasImg, setPaginasImg] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [progresoCarga, setProgresoCarga] = useState({ actual: 0, total: 0 });
  const [errorMsg, setErrorMsg] = useState('');
  const [paginaActual, setPaginaActual] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [layout, setLayout] = useState(() =>
    computeFlipbookLayout(
      typeof window !== 'undefined' ? window.innerWidth : 1280,
      typeof window !== 'undefined' ? window.innerHeight : 800
    )
  );
  const [modoLectura, setModoLectura] = useState(() => layout.defaultViewMode);
  const [downloadBlobUrl, setDownloadBlobUrl] = useState('');
  const bookRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const pageRefs = useRef([]);

  useEffect(() => {
    const actualizarLayout = () => {
      const next = computeFlipbookLayout(window.innerWidth, window.innerHeight);
      setLayout((prev) => {
        if (prev.isMobile !== next.isMobile) {
          setModoLectura(next.defaultViewMode);
        }
        return next;
      });
    };

    window.addEventListener('resize', actualizarLayout);
    window.addEventListener('orientationchange', actualizarLayout);
    return () => {
      window.removeEventListener('resize', actualizarLayout);
      window.removeEventListener('orientationchange', actualizarLayout);
    };
  }, []);

  useEffect(() => {
    let cancelado = false;
    let objectUrlCreada = '';

    const obtenerBytesPdf = async () => {
      if (pdfData instanceof Uint8Array) {
        return pdfData.slice();
      }
      if (pdfData instanceof ArrayBuffer) {
        return new Uint8Array(pdfData.slice(0));
      }
      if (typeof pdfData === 'string' && pdfData.startsWith('data:')) {
        return decodeBase64PdfToUint8Array(pdfData);
      }

      if (typeof pdfUrl === 'string' && pdfUrl.trim().startsWith('data:')) {
        return decodeBase64PdfToUint8Array(pdfUrl.trim());
      }

      const candidatos = [];
      if (typeof pdfUrl === 'string' && pdfUrl.trim() !== '') {
        candidatos.push(pdfUrl.trim());
      }
      candidatos.push('/manual_plc.pdf');
      candidatos.push('https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf');

      for (const url of candidatos) {
        try {
          const response = await fetch(url);
          if (response.ok) {
            const buffer = await response.arrayBuffer();
            if (buffer && buffer.byteLength > 0) {
              return new Uint8Array(buffer);
            }
          }
        } catch {
          // Continuar con el siguiente respaldo
        }
      }

      throw new Error('No se pudo cargar el archivo PDF. Verifica que el archivo o enlace sea válido.');
    };

    const renderizarPdf = async () => {
      try {
        setCargando(true);
        setErrorMsg('');
        setPaginasImg([]);
        setPaginaActual(1);
        setZoom(1);
        setProgresoCarga({ actual: 0, total: 0 });

        const bytes = await obtenerBytesPdf();
        if (cancelado) return;

        // Crear enlace local para descarga directa en celular o PC
        const blob = new Blob([bytes], { type: 'application/pdf' });
        objectUrlCreada = URL.createObjectURL(blob);
        setDownloadBlobUrl(objectUrlCreada);

        // Pasamos una copia para que pdf.js no invalide el buffer del Blob
        const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
        const pdf = await loadingTask.promise;
        if (cancelado) return;

        setProgresoCarga({ actual: 0, total: pdf.numPages });
        const esCelularAhora = typeof window !== 'undefined' && window.innerWidth <= 768;
        const escalaRender = esCelularAhora ? 1.6 : 2.2;
        const imagenesCargadas = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          if (cancelado) return;
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: escalaRender });
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');

          canvas.height = viewport.height;
          canvas.width = viewport.width;

          await page.render({ canvasContext: context, viewport }).promise;
          // JPEG 0.90 en móvil reduce ~5x el consumo de RAM manteniendo alta nitidez
          const dataUrlImg = esCelularAhora
            ? canvas.toDataURL('image/jpeg', 0.9)
            : canvas.toDataURL('image/png');
          imagenesCargadas.push(dataUrlImg);
          setProgresoCarga({ actual: i, total: pdf.numPages });

          // Liberar memoria del canvas temporal en móviles
          canvas.width = 0;
          canvas.height = 0;
        }

        if (!cancelado) {
          setPaginasImg(imagenesCargadas);
          setCargando(false);
        }
      } catch (err) {
        console.error('Error detallado cargando PDF:', err);
        if (!cancelado) {
          setErrorMsg(err?.message || 'No se pudo procesar el archivo PDF.');
          setCargando(false);
        }
      }
    };

    if (pdfUrl !== undefined || pdfData !== undefined) {
      renderizarPdf();
    }

    return () => {
      cancelado = true;
      if (objectUrlCreada) {
        URL.revokeObjectURL(objectUrlCreada);
      }
    };
  }, [pdfUrl, pdfData]);

  // Zoom ampliado hasta el 300% (3.0)
  const aumentarZoom = () => setZoom((prev) => Math.min(Number((prev + 0.25).toFixed(2)), 3.0));
  const reducirZoom = () => setZoom((prev) => Math.max(Number((prev - 0.25).toFixed(2)), 1));
  const resetearZoom = () => setZoom(1);

  // Manejador unificado de giro de página
  const manejarGiroPagina = (e) => {
    if (e && typeof e.data === 'number') {
      setPaginaActual(e.data + 1);
    } else if (bookRef.current && typeof bookRef.current.pageFlip === 'function') {
      const pageIndex = bookRef.current.pageFlip().getCurrentPageIndex();
      setPaginaActual(pageIndex + 1);
    }
  };

  const irAPaginaScroll = (numeroPagina) => {
    const target = Math.max(1, Math.min(paginasImg.length, numeroPagina));
    setPaginaActual(target);
    const el = pageRefs.current[target - 1];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const paginaAnterior = () => {
    if (modoLectura === 'scroll') {
      irAPaginaScroll(paginaActual - 1);
      return;
    }
    if (bookRef.current && typeof bookRef.current.pageFlip === 'function') {
      bookRef.current.pageFlip().flipPrev();
      setTimeout(() => {
        if (bookRef.current && typeof bookRef.current.pageFlip === 'function') {
          const pageIndex = bookRef.current.pageFlip().getCurrentPageIndex();
          setPaginaActual(pageIndex + 1);
        }
      }, 120);
    }
  };

  const paginaSiguiente = () => {
    if (modoLectura === 'scroll') {
      irAPaginaScroll(paginaActual + 1);
      return;
    }
    if (bookRef.current && typeof bookRef.current.pageFlip === 'function') {
      bookRef.current.pageFlip().flipNext();
      setTimeout(() => {
        if (bookRef.current && typeof bookRef.current.pageFlip === 'function') {
          const pageIndex = bookRef.current.pageFlip().getCurrentPageIndex();
          setPaginaActual(pageIndex + 1);
        }
      }, 120);
    }
  };

  const manejarScrollMovil = () => {
    if (modoLectura !== 'scroll' || !scrollContainerRef.current) return;
    const containerTop = scrollContainerRef.current.getBoundingClientRect().top;
    let mejorIdx = 0;
    let menorDist = Infinity;
    pageRefs.current.forEach((node, idx) => {
      if (!node) return;
      const dist = Math.abs(node.getBoundingClientRect().top - containerTop - 16);
      if (dist < menorDist) {
        menorDist = dist;
        mejorIdx = idx;
      }
    });
    setPaginaActual(mejorIdx + 1);
  };

  const nombreDescarga = `${(tituloLibro || 'libro-portico-san-marcos')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '') || 'documento'}.pdf`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Visor PDF: ${tituloLibro || 'Libro Digital'}`}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100dvh',
        backgroundColor: 'rgba(2, 6, 23, 0.96)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 99999,
        backdropFilter: 'blur(10px)',
        padding: layout.isMobile ? '6px' : '12px',
        boxSizing: 'border-box'
      }}
    >
      <div
        style={{
          background: '#0f172a',
          padding: layout.isMobile ? '10px 10px 12px 10px' : '15px 25px',
          borderRadius: layout.isMobile ? '12px' : '16px',
          width: '100%',
          maxWidth: '1380px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          boxShadow: '0 25px 50px rgba(0,0,0,0.7)',
          overflow: 'hidden',
          border: '1px solid #1e293b',
          boxSizing: 'border-box'
        }}
      >
        {/* BARRA SUPERIOR DE CONTROL RESPONSIVA (PC Y CELULAR) */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: layout.isMobile ? '8px' : '12px',
            marginBottom: '10px',
            color: '#fff',
            borderBottom: '1px solid #1e293b',
            paddingBottom: '10px',
            zIndex: 20
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: layout.isMobile ? '1 1 65%' : '0 1 auto' }}>
            <span
              style={{
                fontWeight: 'bold',
                color: '#38bdf8',
                fontSize: layout.isMobile ? '13px' : '16px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              📖 {tituloLibro ? tituloLibro : 'Visor Flipbook PDF 3D | Pórtico San Marcos'}
            </span>
          </div>

          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar visor PDF"
            style={{
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              padding: layout.isMobile ? '6px 10px' : '6px 14px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: layout.isMobile ? '12px' : '13px',
              order: layout.isMobile ? 2 : 4,
              flexShrink: 0
            }}
          >
            {layout.isMobile ? '✕ Cerrar' : 'Cerrar Visor ✕'}
          </button>

          {/* SELECTOR DE MODO: FLIPBOOK 3D vs LECTURA PDF CELULAR */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              background: '#1e293b',
              padding: '4px',
              borderRadius: '10px',
              border: '1px solid #334155',
              order: layout.isMobile ? 3 : 2
            }}
          >
            <button
              type="button"
              onClick={() => setModoLectura('flipbook')}
              style={{
                background: modoLectura === 'flipbook' ? '#2563eb' : 'transparent',
                color: '#fff',
                border: 'none',
                padding: layout.isMobile ? '5px 9px' : '5px 12px',
                borderRadius: '7px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '11px'
              }}
            >
              📖 Flipbook 3D
            </button>
            <button
              type="button"
              onClick={() => setModoLectura('scroll')}
              style={{
                background: modoLectura === 'scroll' ? '#059669' : 'transparent',
                color: '#fff',
                border: 'none',
                padding: layout.isMobile ? '5px 9px' : '5px 12px',
                borderRadius: '7px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '11px'
              }}
            >
              📱 PDF Móvil
            </button>
          </div>

          {/* CONTROLES DE ZOOM Y DESCARGA */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: '#1e293b',
              padding: '4px 10px',
              borderRadius: '20px',
              border: '1px solid #334155',
              order: layout.isMobile ? 4 : 3
            }}
          >
            {!layout.isMobile && (
              <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 'bold' }}>Zoom:</span>
            )}
            <button
              type="button"
              onClick={reducirZoom}
              disabled={zoom <= 1}
              aria-label="Reducir zoom"
              style={{
                background: zoom <= 1 ? '#334155' : '#2563eb',
                color: '#fff',
                border: 'none',
                padding: '4px 10px',
                borderRadius: '6px',
                cursor: zoom <= 1 ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
                fontSize: '15px',
                lineHeight: 1
              }}
            >
              −
            </button>
            <span
              style={{
                color: '#38bdf8',
                fontSize: '12px',
                fontWeight: 'bold',
                minWidth: '40px',
                textAlign: 'center'
              }}
            >
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={aumentarZoom}
              disabled={zoom >= 3.0}
              aria-label="Aumentar zoom"
              style={{
                background: zoom >= 3.0 ? '#334155' : '#2563eb',
                color: '#fff',
                border: 'none',
                padding: '4px 10px',
                borderRadius: '6px',
                cursor: zoom >= 3.0 ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
                fontSize: '15px',
                lineHeight: 1
              }}
            >
              +
            </button>
            {zoom !== 1 && (
              <button
                type="button"
                onClick={resetearZoom}
                aria-label="Restablecer zoom"
                style={{
                  background: '#64748b',
                  color: '#fff',
                  border: 'none',
                  padding: '4px 7px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '11px'
                }}
              >
                ↺
              </button>
            )}
            {downloadBlobUrl && (
              <a
                href={downloadBlobUrl}
                download={nombreDescarga}
                title="Descargar PDF"
                style={{
                  background: '#059669',
                  color: '#fff',
                  textDecoration: 'none',
                  padding: '4px 9px',
                  borderRadius: '6px',
                  fontWeight: 'bold',
                  fontSize: '11px',
                  marginLeft: '2px'
                }}
              >
                ⬇ PDF
              </a>
            )}
          </div>
        </div>

        {cargando && (
          <div style={{ color: '#38bdf8', margin: 'auto', textAlign: 'center', padding: '20px' }}>
            <div style={{ fontSize: layout.isMobile ? '17px' : '20px', fontWeight: 'bold', marginBottom: '8px' }}>
              ⏳ Renderizando libro PDF interactivo...
            </div>
            {progresoCarga.total > 0 && (
              <div style={{ fontSize: '13px', color: '#94a3b8' }}>
                Procesando página {progresoCarga.actual} de {progresoCarga.total}
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div style={{ color: '#f87171', margin: 'auto', textAlign: 'center', maxWidth: '500px', padding: '16px' }}>
            ⚠️ {errorMsg}
          </div>
        )}

        {/* ÁREA DE VISUALIZACIÓN: MODO FLIPBOOK 3D O MODO LECTURA PDF MÓVIL */}
        {!cargando && paginasImg.length > 0 && (
          <>
            {modoLectura === 'scroll' ? (
              <div
                ref={scrollContainerRef}
                onScroll={manejarScrollMovil}
                data-testid="pdf-mobile-scroll-view"
                style={{
                  flex: 1,
                  width: '100%',
                  overflow: 'auto',
                  WebkitOverflowScrolling: 'touch',
                  padding: layout.isMobile ? '8px 2px 24px 2px' : '16px 10px 28px 10px',
                  boxSizing: 'border-box'
                }}
              >
                <div
                  style={{
                    width: `${Math.round(zoom * 100)}%`,
                    maxWidth: zoom === 1 ? '820px' : 'none',
                    margin: '0 auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    transition: 'width 0.2s ease'
                  }}
                >
                  {paginasImg.map((imgSrc, index) => (
                    <div
                      key={index}
                      ref={(el) => {
                        pageRefs.current[index] = el;
                      }}
                      style={{
                        background: '#ffffff',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
                        border: '1px solid #334155'
                      }}
                    >
                      <div
                        style={{
                          background: '#1e293b',
                          color: '#94a3b8',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          padding: '5px 12px',
                          display: 'flex',
                          justifyContent: 'space-between'
                        }}
                      >
                        <span>Página {index + 1}</span>
                        <span>de {paginasImg.length}</span>
                      </div>
                      <img
                        src={imgSrc}
                        alt={`Página ${index + 1}`}
                        style={{
                          width: '100%',
                          height: 'auto',
                          display: 'block',
                          userSelect: 'none'
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div
                data-testid="pdf-flipbook-view"
                style={{
                  flex: 1,
                  width: '100%',
                  overflow: 'auto',
                  WebkitOverflowScrolling: 'touch',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'flex-start',
                  padding: layout.isMobile ? '8px 0' : '20px 0',
                  boxSizing: 'border-box'
                }}
              >
                <div
                  style={{
                    margin: '0 auto',
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top center',
                    transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    marginBottom: zoom > 1 ? `${(zoom - 1) * layout.pageHeight}px` : '0px'
                  }}
                >
                  <HTMLFlipBook
                    key={`${layout.isMobile ? 'mob' : 'desk'}-${layout.pageWidth}-${paginasImg.length}`}
                    width={layout.pageWidth}
                    height={layout.pageHeight}
                    size="fixed"
                    minWidth={240}
                    maxWidth={500}
                    minHeight={320}
                    maxHeight={720}
                    showCover={true}
                    drawShadow={true}
                    flippingTime={layout.isMobile ? 450 : 700}
                    usePortrait={layout.usePortrait}
                    startPage={Math.max(0, paginaActual - 1)}
                    mobileScrollSupport={true}
                    ref={bookRef}
                    onFlip={manejarGiroPagina}
                    style={{ margin: '0 auto', boxShadow: '0 25px 50px rgba(0,0,0,0.8)' }}
                  >
                    {paginasImg.map((imgSrc, index) => (
                      <div
                        key={index}
                        className="page"
                        style={{
                          background: '#fff',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          overflow: 'hidden'
                        }}
                      >
                        <img
                          src={imgSrc}
                          alt={`Página ${index + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      </div>
                    ))}
                  </HTMLFlipBook>
                </div>
              </div>
            )}

            {/* NAVEGACIÓN INFERIOR RESPONSIVA */}
            <div
              style={{
                marginTop: 'auto',
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                gap: layout.isMobile ? '10px' : '25px',
                alignItems: 'center',
                paddingTop: '8px',
                paddingBottom: '4px',
                borderTop: '1px solid #1e293b',
                zIndex: 20
              }}
            >
              <button
                type="button"
                onClick={paginaAnterior}
                disabled={paginaActual <= 1}
                style={{
                  padding: layout.isMobile ? '9px 12px' : '10px 20px',
                  background: paginaActual <= 1 ? '#334155' : '#2563eb',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: paginaActual <= 1 ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: layout.isMobile ? '12px' : '14px'
                }}
              >
                {layout.isMobile ? '◀ Anterior' : '◀ Página Anterior'}
              </button>

              <span
                style={{
                  color: '#cbd5e1',
                  fontSize: layout.isMobile ? '13px' : '16px',
                  fontWeight: 'bold',
                  whiteSpace: 'nowrap'
                }}
              >
                Página {paginaActual} de {paginasImg.length}
              </span>

              <button
                type="button"
                onClick={paginaSiguiente}
                disabled={paginaActual >= paginasImg.length}
                style={{
                  padding: layout.isMobile ? '9px 12px' : '10px 20px',
                  background: paginaActual >= paginasImg.length ? '#334155' : '#2563eb',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: paginaActual >= paginasImg.length ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: layout.isMobile ? '12px' : '14px'
                }}
              >
                {layout.isMobile ? 'Siguiente ▶' : 'Siguiente Página ▶'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}