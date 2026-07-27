const express = require("express");
const { enviarPeticionAN8n } = require("../services/n8n.service");

const router = express.Router();

function validarPeticion(datos) {
  const campos = [
    "ciudad",
    "fecha",
    "entidad",
    "nombre",
    "tipoDocumento",
    "documento",
    "correo",
    "tipoPeticion",
    "asunto",
    "hechos",
    "solicitud"
  ];

  for (const campo of campos) {
    if (!datos[campo]) {
      return `El campo ${campo} es obligatorio.`;
    }
  }

  return null;
}

router.post("/generar", async (req, res) => {
  try {
    const datos = req.body;
    const error = validarPeticion(datos);

    if (error) {
      return res.status(400).json({
        ok: false,
        mensaje: error
      });
    }

    const resultadoN8n = await enviarPeticionAN8n({
      ...datos,
      origen: "nodejs",
      clase: 48,
      modulo: 5,
      fechaRecepcion: new Date().toISOString()
    });

    return res.json({
      ok: true,
      mensaje: "Solicitud recibida correctamente.",
      modo: resultadoN8n.modo || "n8n",
      estado: resultadoN8n.estado || "recibida",
      linkDocumento: resultadoN8n.linkDocumento || null
    });
  } catch (error) {
    console.error("Error al generar petición:", error.message);

    const errorDetalle = process.env.APP_ENV === "development" ? error.stack : undefined;

    return res.status(502).json({
      ok: false,
      mensaje: error.message || "No fue posible generar la petición en este momento.",
      ...(errorDetalle ? { detalle: errorDetalle } : {})
    });
  }
});

module.exports = router;