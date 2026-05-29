// src/controllers/reportController.js
import {
    generateMedicalReportPDF,
    generateMedicalReportExcel,
    generateFinancialReportExcel,
    generateEstadisticasExcel
} from '../services/reportService.js';

export const generatePDF = async (req, res) => {
    try {
        const { petId, fechaInicio, fechaFin, tipo } = req.body;
        const userId = req.user.id;

        // Reporte de estadísticas para veterinario
        if (tipo === 'estadisticas_veterinario') {
            // Por ahora, devolvemos un mensaje (pendiente implementar PDF)
            return res.status(400).json({ error: 'PDF para estadísticas en desarrollo. Usa Excel por ahora.' });
        }

        // Reporte financiero para admin
        if (tipo === 'estadisticas_admin') {
            // Por ahora, devolvemos un mensaje (pendiente implementar PDF)
            return res.status(400).json({ error: 'PDF para finanzas en desarrollo. Usa Excel por ahora.' });
        }

        // Reporte médico para cliente
        if (!petId) {
            return res.status(400).json({ error: 'Se requiere el ID de la mascota' });
        }

        const pdfBuffer = await generateMedicalReportPDF(petId, userId, fechaInicio, fechaFin);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=reporte-medico.pdf');
        res.send(pdfBuffer);
    } catch (error) {
        console.error('Error generando PDF:', error);
        res.status(500).json({ error: error.message });
    }
};

export const generateExcel = async (req, res) => {
    try {
        const { petId, fechaInicio, fechaFin, tipo, data } = req.body;
        const userId = req.user.id;

        console.log('📊 Generando Excel:', { tipo, petId, fechaInicio, fechaFin });

        // Reporte de estadísticas para veterinario
        if (tipo === 'estadisticas_veterinario') {
            const workbook = await generateEstadisticasExcel(data, fechaInicio, fechaFin);

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename=estadisticas_veterinario.xlsx');
            return res.send(workbook);
        }

        // Reporte financiero para admin
        if (tipo === 'estadisticas_admin') {
            const workbook = await generateFinancialReportExcel(fechaInicio, fechaFin, data?.incluirSecciones || {});

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename=reporte_financiero.xlsx');
            return res.send(workbook);
        }

        // Reporte médico para cliente
        if (!petId) {
            return res.status(400).json({ error: 'Se requiere el ID de la mascota' });
        }

        const excelBuffer = await generateMedicalReportExcel(petId, userId, fechaInicio, fechaFin);

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=reporte-medico.xlsx');
        res.send(excelBuffer);
    } catch (error) {
        console.error('Error generando Excel:', error);
        res.status(500).json({ error: error.message });
    }
};