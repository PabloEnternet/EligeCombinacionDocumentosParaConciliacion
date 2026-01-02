# Conciliación de Documentos N21

Módulo para encontrar combinaciones de documentos cuya suma de montos sea igual al monto de un abono a conciliar.

## Instalación

```javascript
const { encontrarCombinaciones, formatearCombinacion } = require('./conciliacionN21');
```

## Estructuras de Datos

### DocumentoConciliar

```javascript
{
    identificador: string,  // Identificador único del documento
    fecha: Date,            // Fecha del documento
    monto: number           // Monto del documento
}
```

### AbonoConciliar

```javascript
{
    montoTotal: number      // Monto total del abono a conciliar
}
```

### Combinacion (retorno)

```javascript
{
    documentos: DocumentoConciliar[],  // Lista de documentos en la combinación
    listaFechas: string                // Fechas ordenadas (formato: "YYYY-MM-DD,YYYY-MM-DD,...")
}
```

## Función Principal

### `encontrarCombinaciones(abono, documentos, limiteCombinaciones)`

Encuentra todas las combinaciones de documentos cuya suma de montos sea igual al monto total del abono.

#### Parámetros

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `abono` | `AbonoConciliar` | Sí | Objeto con el monto total a conciliar |
| `documentos` | `DocumentoConciliar[]` | Sí | Lista de documentos disponibles |
| `limiteCombinaciones` | `number \| null` | No | Límite máximo de combinaciones a retornar. Default: `null` (sin límite) |

#### Retorno

`Combinacion[]` - Lista de combinaciones válidas ordenadas por `listaFechas` (fechas más antiguas primero).

#### Ejemplo Básico

```javascript
const { encontrarCombinaciones, formatearCombinacion } = require('./conciliacionN21');

// Definir documentos
const documentos = [
    { identificador: 'DOC001', fecha: new Date(2024, 0, 15), monto: 500 },
    { identificador: 'DOC002', fecha: new Date(2024, 0, 10), monto: 300 },
    { identificador: 'DOC003', fecha: new Date(2024, 0, 20), monto: 200 },
    { identificador: 'DOC004', fecha: new Date(2024, 0, 5), monto: 500 },
    { identificador: 'DOC005', fecha: new Date(2024, 0, 25), monto: 700 }
];

// Definir abono
const abono = { montoTotal: 1000 };

// Buscar todas las combinaciones
const combinaciones = encontrarCombinaciones(abono, documentos);

console.log(`Combinaciones encontradas: ${combinaciones.length}`);
combinaciones.forEach((combo, i) => {
    console.log(`${i + 1}. ${formatearCombinacion(combo)}`);
});
```

#### Ejemplo con Límite

```javascript
// Buscar solo las 10 mejores combinaciones (fechas más antiguas)
const topCombinaciones = encontrarCombinaciones(abono, documentos, 10);

console.log(`Top ${topCombinaciones.length} combinaciones:`);
topCombinaciones.forEach((combo, i) => {
    console.log(`${i + 1}. ${formatearCombinacion(combo)}`);
});
```

## Función Auxiliar

### `formatearCombinacion(combinacion)`

Formatea una combinación para mostrar en consola.

#### Parámetros

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `combinacion` | `Combinacion` | Combinación a formatear |

#### Retorno

`string` - Representación en texto de la combinación.

#### Formato de Salida

```
[YYYY-MM-DD,YYYY-MM-DD,...] (ID1, ID2, ...): monto1 + monto2 + ... = total
```

#### Ejemplo

```javascript
const combo = combinaciones[0];
console.log(formatearCombinacion(combo));
// Output: [2024-01-05,2024-01-10,2024-01-20] (DOC003, DOC002, DOC004): 200.00 + 300.00 + 500.00 = 1000.00
```

## CLI (Línea de Comandos)

### Uso

```bash
node cli.js <archivo_entrada>
```

### Formato del Archivo de Entrada

```
<monto_abono>
<identificador>,<fecha>,<monto>
<identificador>,<fecha>,<monto>
...
```

- Primera línea: monto del abono a conciliar
- Líneas siguientes: documentos en formato `identificador,fecha(YYYY-MM-DD),monto`

### Ejemplo de Archivo

```
1000.00
DOC001,2024-01-15,500.00
DOC002,2024-01-10,300.00
DOC003,2024-01-20,200.00
DOC004,2024-01-05,500.00
DOC005,2024-01-25,700.00
```

### Ejecución

```bash
node cli.js ejemplo.txt
```

### Salida

```
Abono a conciliar: 1000.00
Documentos disponibles: 5
------------------------------------------------------------
Combinaciones encontradas: 4
------------------------------------------------------------
1. [2024-01-05,2024-01-10,2024-01-20] (DOC003, DOC002, DOC004): 200.00 + 300.00 + 500.00 = 1000.00
2. [2024-01-05,2024-01-15] (DOC004, DOC001): 500.00 + 500.00 = 1000.00
3. [2024-01-10,2024-01-15,2024-01-20] (DOC003, DOC002, DOC001): 200.00 + 300.00 + 500.00 = 1000.00
4. [2024-01-10,2024-01-25] (DOC002, DOC005): 300.00 + 700.00 = 1000.00
```

## Optimizaciones

El algoritmo implementa las siguientes optimizaciones:

1. **Poda temprana**: Los documentos se ordenan por monto ascendente. Si agregar un documento excede el objetivo, se descartan todos los documentos restantes (ya que tienen montos mayores o iguales).

2. **Inserción ordenada con límite**: Cuando se usa `limiteCombinaciones`, las combinaciones se mantienen ordenadas durante la búsqueda usando búsqueda binaria. Las combinaciones que quedarían fuera del límite se descartan inmediatamente.

## Rendimiento

| Documentos | Sin límite | Con límite 20 |
|------------|------------|---------------|
| 5 | ~0.01s | ~0.01s |
| 20 | ~0.13s (743 combos) | ~0.10s |
| 30 | ~2.20s (49,426 combos) | ~0.70s |

## Notas

- El algoritmo usa una tolerancia de `0.001` para comparaciones de montos (evita problemas de punto flotante).
- Las fechas en `listaFechas` están ordenadas de más antigua a más nueva.
- Las combinaciones se ordenan por `listaFechas`, priorizando las que contienen documentos con fechas más antiguas.
