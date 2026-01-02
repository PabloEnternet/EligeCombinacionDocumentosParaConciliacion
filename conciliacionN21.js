/**
 * Módulo para encontrar combinaciones de documentos que suman el monto de un abono a conciliar.
 * Implementa poda temprana para optimizar la búsqueda.
 */

/**
 * @typedef {Object} DocumentoConciliar
 * @property {string} identificador - Identificador único del documento
 * @property {Date} fecha - Fecha del documento
 * @property {number} monto - Monto del documento
 */

/**
 * @typedef {Object} AbonoConciliar
 * @property {number} montoTotal - Monto total del abono a conciliar
 */

/**
 * @typedef {Object} Combinacion
 * @property {DocumentoConciliar[]} documentos - Lista de documentos en la combinación
 * @property {string} listaFechas - Fechas ordenadas de más antigua a más nueva (formato: "YYYY-MM-DD,YYYY-MM-DD,...")
 */

/**
 * Genera el string de lista de fechas ordenadas de más antigua a más nueva.
 * @param {DocumentoConciliar[]} documentos - Lista de documentos
 * @returns {string} - Fechas ordenadas separadas por coma
 */
function generarListaFechas(documentos) {
    return documentos
        .map(d => d.fecha)
        .sort((a, b) => a - b)
        .map(fecha => fecha.toISOString().split('T')[0])
        .join(',');
}

/**
 * Inserta una combinación en la lista manteniendo el orden por listaFechas.
 * Si hay límite y la lista está llena, solo inserta si la combinación queda dentro del límite.
 * @param {Combinacion[]} lista - Lista de combinaciones ordenada
 * @param {Combinacion} combinacion - Combinación a insertar
 * @param {number|null} limite - Límite máximo de combinaciones (null = sin límite)
 * @returns {boolean} - true si se insertó, false si no
 */
function insertarOrdenado(lista, combinacion, limite) {
    // Búsqueda binaria para encontrar posición de inserción
    let inicio = 0;
    let fin = lista.length;

    while (inicio < fin) {
        const medio = Math.floor((inicio + fin) / 2);
        if (lista[medio].listaFechas.localeCompare(combinacion.listaFechas) < 0) {
            inicio = medio + 1;
        } else {
            fin = medio;
        }
    }

    // Si hay límite y la lista está llena
    if (limite && lista.length >= limite) {
        // Si la posición es >= limite, la combinación quedaría fuera
        if (inicio >= limite) {
            return false;
        }
        // Eliminar la última para hacer espacio
        lista.pop();
    }

    // Insertar en la posición correcta
    lista.splice(inicio, 0, combinacion);
    return true;
}

/**
 * Encuentra todas las combinaciones de documentos cuya suma de montos
 * sea igual al monto total del abono. Usa poda temprana para optimizar.
 *
 * @param {AbonoConciliar} abono - El abono a conciliar con su monto total
 * @param {DocumentoConciliar[]} documentos - Lista de documentos disponibles
 * @param {number|null} limiteCombinaciones - Límite máximo de combinaciones a retornar (null = sin límite)
 * @returns {Combinacion[]} Lista de combinaciones válidas ordenadas por listaFechas
 */
function encontrarCombinaciones(abono, documentos, limiteCombinaciones = null) {
    const combinacionesValidas = [];
    const objetivo = abono.montoTotal;
    const TOLERANCIA = 0.001;

    // Ordenar documentos por monto ascendente (poda), luego por fecha ascendente
    const documentosOrdenados = [...documentos].sort((a, b) => {
        if (a.monto !== b.monto) {
            return a.monto - b.monto;
        }
        return a.fecha - b.fecha;
    });

    /**
     * Búsqueda recursiva con poda temprana.
     * @param {number} inicio - Índice de inicio en el arreglo
     * @param {DocumentoConciliar[]} combinacionActual - Combinación en construcción
     * @param {number} sumaActual - Suma acumulada de la combinación actual
     */
    function buscar(inicio, combinacionActual, sumaActual) {
        // Si la suma actual es igual al objetivo, encontramos una combinación válida
        if (Math.abs(sumaActual - objetivo) < TOLERANCIA) {
            const nuevaCombinacion = {
                documentos: [...combinacionActual],
                listaFechas: generarListaFechas(combinacionActual)
            };
            insertarOrdenado(combinacionesValidas, nuevaCombinacion, limiteCombinaciones);
            // Continuamos buscando porque puede haber más combinaciones
        }

        // Poda: si la suma actual ya excede el objetivo, no seguir por esta rama
        if (sumaActual >= objetivo + TOLERANCIA) {
            return;
        }

        // Explorar las siguientes opciones
        for (let i = inicio; i < documentosOrdenados.length; i++) {
            const doc = documentosOrdenados[i];
            const nuevaSuma = sumaActual + doc.monto;

            // Poda temprana: si agregar este documento excede el objetivo,
            // todos los siguientes también lo excederán (están ordenados por monto)
            if (nuevaSuma > objetivo + TOLERANCIA) {
                break;
            }

            combinacionActual.push(doc);
            buscar(i + 1, combinacionActual, nuevaSuma);
            combinacionActual.pop();
        }
    }

    // Iniciar búsqueda
    buscar(0, [], 0);

    // La lista ya está ordenada por listaFechas gracias a insertarOrdenado
    return combinacionesValidas;
}

/**
 * Formatea una combinación para mostrar en consola.
 * @param {Combinacion} combinacion - La combinación a formatear
 * @returns {string} - Representación en texto de la combinación
 */
function formatearCombinacion(combinacion) {
    const ids = combinacion.documentos.map(d => d.identificador).join(', ');
    const montos = combinacion.documentos.map(d => d.monto.toFixed(2)).join(' + ');
    const total = combinacion.documentos.reduce((acc, d) => acc + d.monto, 0);

    return `[${combinacion.listaFechas}] (${ids}): ${montos} = ${total.toFixed(2)}`;
}

module.exports = {
    encontrarCombinaciones,
    formatearCombinacion,
    generarListaFechas
};
