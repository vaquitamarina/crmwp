# Demo de ventas para clínicas dentales

El bot atiende como una clínica ficticia. Los datos están en `demo/clinica.json`.

## Preparación (una sola vez)

1. **Publique el CRM** con esta versión del código. Meta no puede enviar mensajes a `localhost`.
2. Si usa Gemini, aplique la migración `supabase/migrations/075_ai_gemini.sql`.
3. **Cree la cuenta de demo** en `/signup` con un correo que no use en otra cuenta del CRM.
4. Con esa cuenta abierta, entre a **Agentes de IA**, elija el proveedor, pegue la clave y guarde.
5. En la misma sesión abra `/api/account` y copie el valor `id`. Póngalo en `.env.local`:
   `DEMO_ACCOUNT_ID=el-id-copiado`
6. En **Configuración**, conecte un número de WhatsApp que solo use la demo.
7. Cargue los datos: `npm run demo:cargar`
8. Pruebe el bot: `npm run demo:probar`. La tabla queda en `demo/resultados.md`.

`demo:probar` llama a la IA con la clave de la cuenta de demo, así que consume saldo. No envía mensajes de WhatsApp ni escribe en la base de datos. Tarda unos 3 minutos, porque va al ritmo del plan gratuito de Gemini (15 solicitudes por minuto).

## Adaptar la demo a una clínica (menos de 10 minutos)

1. Copie la plantilla: `cp demo/clinica.json demo/clinica-prospecto.json`
2. Cambie nombre, horario, dirección, pagos, servicios y precios. En `saludo`, cambie "una clínica ficticia" por el nombre de la clínica. El saludo va en una sola línea y sin corchetes.
3. Cárguela: `npm run demo:cargar -- demo/clinica-prospecto.json`
4. Reinicie la demo si ya había escrito desde ese celular: el saludo solo sale en un chat nuevo.
5. Escriba al bot y pregunte un precio para confirmar.

Los archivos `demo/clinica-*.json` no se suben a GitHub, porque el repositorio es público. Para volver a la clínica ficticia: `npm run demo:cargar`

## Reiniciar la demo

`npm run demo:reiniciar`

Muestra cuántos contactos borrará y pide escribir el nombre de la cuenta. Borra los contactos de prueba con sus chats y citas, y no se puede deshacer. Conserva los contactos con la etiqueta **Prospecto**, y no toca otras cuentas. Las fotos y audios recibidos quedan en el almacenamiento de Supabase.

## Guion de 15 minutos

| Minuto | Qué hacer |
|---|---|
| Antes | Reinicie la demo, cargue la clínica y abra **Bandeja de entrada** en la computadora. |
| 0–2 | Pregunte cuántos mensajes recibe al día y qué pasa con los que llegan de noche. |
| 2–4 | Pídale que escriba al número desde su celular: *¿cuánto cuesta una limpieza?* El bot saluda y responde en el mismo mensaje. |
| 4–7 | Pídale que solicite una cita. El bot pide nombre, tratamiento y horario, uno por uno. |
| 7–10 | Muestre ese chat en la **Bandeja de entrada**, con la etiqueta **Solicitud de cita**, y la tarjeta en **Embudos → Citas**. Muévala a *Confirmada*. |
| 10–12 | Pídale que escriba *quiero hablar con una persona*. El bot avisa y se detiene, y el chat aparece en **Pendientes**. Respóndale usted. |
| 12–13 | Pulse **Reanudar IA** para mostrar que el bot puede volver a atender. |
| 13–15 | Pídale que escriba *QUIERO INFO*. El bot pide su nombre y el de su clínica, y el contacto queda como **Prospecto**. Acuerde el siguiente paso. |

## Límites conocidos

- El bot no contesta notas de voz, fotos sin texto ni stickers. Si el primer mensaje es una nota de voz, tampoco envía el saludo.
- Si la IA está saturada, el bot reintenta hasta 25 segundos. Si sigue fallando o se queda sin saldo, no contesta. Las emergencias con frases claras y QUIERO INFO sí funcionan, porque no usan la IA.
- Con el plan gratuito de Gemini, el bot deja sin respuesta los mensajes que pasen de 15 por minuto entre todos los chats. Active la facturación antes de poner anuncios.
- Si el CRM corre en su computadora con ngrok, el bot solo contesta mientras esté encendida y con internet.
- Después de 20 respuestas en un chat, el bot se detiene hasta que alguien pulse **Tomar el control** y luego **Reanudar IA**.
- Si alguien vuelve a escribir QUIERO INFO mientras una persona atiende el chat, el bot repite las dos preguntas.
