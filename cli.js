/**
 * Programa de línea de comando para encontrar combinaciones de documentos a conciliar.
 *
 * Formato del archivo de entrada:
 * - Primera línea: monto del abono a conciliar
 * - Líneas siguientes: identificador,fecha(YYYY-MM-DD),monto
 *
 * Ejemplo:
 * 1000.00
 * DOC001,2024-01-15,500.00
 * DOC002,2024-01-10,300.00
 * DOC003,2024-01-20,200.00
 * DOC004,2024-01-05,500.00
 *
 * Uso: node cli.js <archivo_entrada>
 */

const fs = require('fs');
const path = require('path');
const { encontrarCombinaciones, formatearCombinacion } = require('./conciliacionN21');

/**
 * Parsea el archivo de entrada y retorna el abono y la lista de documentos.
 * @param {string} rutaArchivo - Ruta al archivo de entrada
 * @returns {{ abono: Object, documentos: Object[] }}
 */
function parsearArchivo(rutaArchivo) {
    const rutaAbsoluta = path.resolve(rutaArchivo);

    if (!fs.existsSync(rutaAbsoluta)) {
        throw new Error(`Archivo no encontrado: ${rutaArchivo}`);
    }

    const contenido = fs.readFileSync(rutaAbsoluta, 'utf-8');
    const lineas = contenido.split('\n')
        .map(linea => linea.trim())
        .filter(linea => linea.length > 0);

    if (lineas.length < 1) {
        throw new Error('El archivo debe contener al menos el monto del abono');
    }

    // Primera línea: monto del abono
    const montoAbono = parseFloat(lineas[0]);
    if (isNaN(montoAbono)) {
        throw new Error(`Monto de abono inválido: ${lineas[0]}`);
    }

    const abono = { montoTotal: montoAbono };

    // Líneas siguientes: documentos
    const documentos = [];
    for (let i = 1; i < lineas.length; i++) {
        const linea = lineas[i];
        const partes = linea.split(',');

        if (partes.length !== 3) {
            throw new Error(
                `Línea ${i + 1}: formato inválido. Esperado: identificador,fecha,monto`
            );
        }

        const identificador = partes[0].trim();

        const fechaStr = partes[1].trim();
        const fechaMatch = fechaStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!fechaMatch) {
            throw new Error(
                `Línea ${i + 1}: fecha inválida '${partes[1]}'. Formato esperado: YYYY-MM-DD`
            );
        }
        const fecha = new Date(
            parseInt(fechaMatch[1]),
            parseInt(fechaMatch[2]) - 1,
            parseInt(fechaMatch[3])
        );

        const monto = parseFloat(partes[2].trim());
        if (isNaN(monto)) {
            throw new Error(`Línea ${i + 1}: monto inválido '${partes[2]}'`);
        }

        documentos.push({ identificador, fecha, monto });
    }

    return { abono, documentos };
}

/**
 * Punto de entrada del programa.
 */
function main() {
    const args = process.argv.slice(2);

    if (args.length !== 1) {
        console.error('Uso: node cli.js <archivo_entrada>');
        console.error('');
        console.error('Formato del archivo:');
        console.error('  Primera línea: monto del abono');
        console.error('  Siguientes líneas: identificador,fecha(YYYY-MM-DD),monto');
        process.exit(1);
    }

    let abono, documentos;
    try {
        const resultado = parsearArchivo(args[0]);
        abono = resultado.abono;
        documentos = resultado.documentos;
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }

    console.log(`Abono a conciliar: ${abono.montoTotal.toFixed(2)}`);
    console.log(`Documentos disponibles: ${documentos.length}`);
    console.log('-'.repeat(60));

    const limiteCombinaciones = 20;
    const combinaciones = encontrarCombinaciones(abono, documentos, limiteCombinaciones);

    if (combinaciones.length === 0) {
        console.log('No se encontraron combinaciones válidas.');
        process.exit(0);
    }

    console.log(`Combinaciones encontradas: ${combinaciones.length}`);
    console.log('-'.repeat(60));

    combinaciones.forEach((combo, index) => {
        console.log(`${index + 1}. ${formatearCombinacion(combo)}`);
    });
}

main();
