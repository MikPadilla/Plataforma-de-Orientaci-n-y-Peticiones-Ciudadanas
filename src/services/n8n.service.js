async function enviarPeticionAN8n(datos) {
  const webhookUrl = (process.env.N8N_WEBHOOK_PETICION || "").trim().replace(/\s+/g, "");
  const sharedSecret = (process.env.N8N_SHARED_SECRET || "").trim();

  if (!webhookUrl) {
    return {
      modo: "mock",
      mensaje: "n8n aún no está configurado. Se generó respuesta simulada.",
      linkDocumento: null,
      estado: "pendiente_configuracion_n8n"
    };
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-shared-secret": sharedSecret || ""
    },
    body: JSON.stringify(datos)
  });

  const text = await response.text().catch(() => "");

  if (!response.ok) {
    const detalle = text || "Sin cuerpo de respuesta.";
    throw new Error(`n8n devolvió ${response.status}: ${detalle}`);
  }

  if (!text) {
    throw new Error("n8n devolvió una respuesta vacía al intentar generar la petición.");
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Respuesta de n8n no es JSON válido: ${error.message}. Contenido: ${text}`);
  }
}

module.exports = {
  enviarPeticionAN8n
};