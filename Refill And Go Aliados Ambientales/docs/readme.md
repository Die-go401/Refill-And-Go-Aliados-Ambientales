# Refill & Go

Prototipo funcional del portal de aliados ambientales, construido a partir de
los mockups de Figma.

## Estructura

- `pages/index.html`: documento principal.
- `css/style.css`: estilos, responsive y fuentes.
- `js/main.js`: navegación, formularios, filtros y estados del flujo.
- `assets/images`: fotografías del acceso y de la planta, ilustraciones, escáner, firma y sello QR.
- `assets/icons`: iconos SVG originales del diseño.
- `assets/fonts`: variantes de Inter usadas en los mockups.

## Uso

Abre `pages/index.html` desde un servidor web. En el acceso se incluyen datos
de demostración; acepta los términos y pulsa **Ingresar**. El flujo funcional
principal es:

1. Inicio
2. Recepción de lotes
3. Escanear o registrar lote
4. Confirmar registro
5. Higienizar
6. Aprobar inocuidad
7. Programar despacho

La interfaz se adapta a escritorio, tableta y móvil.
