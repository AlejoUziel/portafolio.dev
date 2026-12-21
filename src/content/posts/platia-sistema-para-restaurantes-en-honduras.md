---
title: "Platia: el sistema para restaurantes que estoy construyendo en Roatán"
author: Uziel Garcia
pubDatetime: 2026-12-20T22:30:00-06:00
featured: true
draft: false
tags:
  - platia
  - restaurantes
  - negocios
ogImage: ../../assets/blog/platia/mapa-de-mesas.jpg
description: "Por qué decidí crear Platia, un punto de venta para restaurantes hondureños que funciona aunque se vaya el internet, y cómo se ve por dentro: mesas, pedidos en tablet y pantalla de cocina."
---

Si has trabajado en un restaurante un sábado por la noche, conoces la escena: el mesero corre con la libreta, la comanda llega a la cocina sin la nota de "sin cebolla", una mesa lleva media hora esperando y nadie se dio cuenta, y al cierre la caja no cuadra.

Ninguno de esos errores es culpa del equipo. Pasan porque todo depende de **papelitos y de la memoria de las personas**, justo en las horas de más trabajo. Por eso estoy construyendo **[Platia](/platia/)**, un sistema para restaurantes pensado para cómo se trabaja aquí en Honduras.

## Contenido

## Por qué otro sistema para restaurantes

Hay muchos puntos de venta en el mercado, pero para un restaurante en Honduras suelen fallar en lo mismo:

- **Dependen del internet.** Si se cae la conexión en plena hora pico, no se puede cobrar.
- **No están hechos para Honduras.** Precios en dólares, sin ISV y sin la factura que pide el SAR.
- **Son difíciles de usar con prisa.** Botones pequeños y demasiadas opciones en cada pantalla.

Platia nace para resolver esas tres cosas: **funciona sin internet**, trabaja **en lempiras, con ISV y factura del SAR**, y tiene pantallas con **botones grandes y pocas opciones**, para que un mesero nuevo lo aprenda en su primer turno.

## Así se ve por dentro

Estas son capturas reales del sistema, con un menú de ejemplo.

### 1. El salón completo de un vistazo

El mapa de mesas muestra cuáles están libres, cuáles ocupadas y cuáles esperan la cuenta. Cada mesa ocupada dice quién la atiende, cuántas personas hay, cuánto tiempo llevan y cuánto han consumido. Arriba aparece un aviso cuando un plato ya está listo en cocina.

![Mapa de mesas de Platia con mesas libres, ocupadas y por cobrar](../../assets/blog/platia/mapa-de-mesas.jpg)

### 2. El pedido se toma en la tablet

El mesero toca la mesa y elige los platillos del menú, separado por categorías. A la derecha ve la cuenta de la mesa, con cada comanda y su estado: si está en cocina o si ya se entregó.

![Pantalla de pedido en la tablet con el menú y la cuenta de la mesa](../../assets/blog/platia/pedido-en-tablet.jpg)

### 3. Extras y observaciones, sin papelitos

Al elegir un platillo se marcan los extras (con su precio, que se suma solo) y las observaciones del cliente con un toque: _sin cebolla, término medio, salsa aparte_. Lo que pidió el cliente llega igual a la cocina, sin depender de la letra del mesero.

![Ventana de un platillo con extras y observaciones para cocina](../../assets/blog/platia/extras-y-observaciones.jpg)

### 4. La cocina ve cada comanda al instante

La pantalla de cocina muestra las comandas en orden de llegada, con las observaciones resaltadas. Si una se atrasa, **se pinta de rojo** para que nadie la pierda. Tiene modo oscuro para usarse junto a la plancha y un botón grande de "Listo" que avisa al mesero.

![Pantalla de cocina en modo oscuro con una comanda atrasada en rojo](../../assets/blog/platia/pantalla-de-cocina.jpg)

## Funciona aunque se vaya el internet

Esta es la parte que más me importaba resolver. En Platia, **la computadora de caja es el servidor del restaurante**. Las tablets y la pantalla de cocina se conectan a ella por el WiFi del local, no por internet.

Si se cae la conexión, el restaurante sigue tomando pedidos y cobrando como si nada. Cuando vuelve el internet, la información se respalda en la nube, para que un daño en la computadora no te haga perder tu menú ni tus ventas.

## Lo que viene

Platia está en desarrollo y estoy trabajando en estas partes para los primeros restaurantes:

- **Cobro y factura con los datos del SAR:** CAI, rango autorizado, fecha límite e ISV, con aviso antes de que se acabe el rango.
- **Cierre de caja** separado por efectivo, tarjeta y transferencia.
- **Usuarios con clave** y permisos para meseros, cocina y caja.
- **Respaldo en la nube** y reportes de ventas.

También ofrezco **la instalación del equipo**: computadora de caja, tablets, pantalla de cocina, impresora térmica, gaveta de dinero y la red WiFi del sistema. Puedes usar el equipo que ya tienes o comprar lo que te falte, y lo dejo todo funcionando.

## ¿Quieres probarlo en tu restaurante?

Estoy abriendo cupos para los primeros restaurantes. Te muestro Platia con un menú como el tuyo, lo instalo y **lo usas 14 días gratis** con tus clientes de verdad, antes de decidir.

👉 **[Conoce Platia y pide tu prueba gratis](/platia/)**, o escríbeme por [WhatsApp](/contacto/) si tienes preguntas.
