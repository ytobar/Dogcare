// src/services/reportService.js
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import pool from '../config/db.js';

// Colores de la marca DogCare
const COLORS = {
    primary: '#EC5B13',
    secondary: '#FF8A42',
    dark: '#333333',
    gray: '#666666',
    lightGray: '#F5F5F5',
    white: '#FFFFFF',
    success: '#4CAF50',
    warning: '#FF9800',
    danger: '#F44336',
    border: '#E0E0E0'
};

// ==================== REPORTE MÉDICO PDF ====================
export const generateMedicalReportPDF = async (petId, userId, fechaInicio, fechaFin) => {
    const petResult = await pool.query(
        `SELECT p.*, u.name as owner_name 
         FROM dogcare.pets p
         JOIN dogcare.users u ON p.owner_id = u.id
         WHERE p.id = $1 AND p.owner_id = $2`,
        [petId, userId]
    );

    if (petResult.rows.length === 0) {
        throw new Error('Mascota no encontrada');
    }

    const pet = petResult.rows[0];

    const appointmentsResult = await pool.query(
        `SELECT a.*, 
                COALESCE(a.notes, 'No registrado') as diagnosis,
                'Según indicación veterinaria' as treatment
         FROM dogcare.appointments a
         WHERE a.pet_id = $1 
         AND a.user_id = $2
         ${fechaInicio ? 'AND a.appointment_date >= $3' : ''}
         ${fechaFin ? 'AND a.appointment_date <= $4' : ''}
         ORDER BY a.appointment_date DESC`,
        fechaInicio && fechaFin ? [petId, userId, fechaInicio, fechaFin] :
            fechaInicio ? [petId, userId, fechaInicio] :
                [petId, userId]
    );

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => { });

    // Header con logo y título
    doc.rect(0, 0, doc.page.width, 80).fill(COLORS.primary);
    doc.fillColor(COLORS.white).fontSize(28).font('Helvetica-Bold').text('DogCare', 50, 25);
    doc.fontSize(12).font('Helvetica').text('Reporte Médico de Mascota', 50, 55);

    // Información del período
    const yStart = 100;
    doc.fillColor(COLORS.dark).fontSize(10).font('Helvetica');
    doc.text(`Período: ${fechaInicio || 'Inicio'} — ${fechaFin || 'Actual'}`, 50, yStart);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 50, yStart + 15);

    // Línea decorativa
    doc.strokeColor(COLORS.primary).lineWidth(2).moveTo(50, yStart + 30).lineTo(doc.page.width - 50, yStart + 30).stroke();

    let y = yStart + 50;

    // Información de la mascota
    doc.fillColor(COLORS.primary).fontSize(14).font('Helvetica-Bold').text('🐕 Información de la Mascota', 50, y);
    y += 25;

    doc.fontSize(11).font('Helvetica-Bold').fillColor(COLORS.dark);
    doc.text(`Nombre:`, 50, y, { continued: true });
    doc.font('Helvetica').fillColor(COLORS.gray).text(` ${pet.name}`);
    y += 18;
    doc.font('Helvetica-Bold').text(`Raza:`, 50, y, { continued: true });
    doc.font('Helvetica').fillColor(COLORS.gray).text(` ${pet.breed || 'No especificada'}`);
    y += 18;
    doc.font('Helvetica-Bold').text(`Edad:`, 50, y, { continued: true });
    doc.font('Helvetica').fillColor(COLORS.gray).text(` ${pet.age} años`);
    y += 18;
    doc.font('Helvetica-Bold').text(`Dueño:`, 50, y, { continued: true });
    doc.font('Helvetica').fillColor(COLORS.gray).text(` ${pet.owner_name}`);
    y += 25;

    // Historial de consultas
    doc.fillColor(COLORS.primary).fontSize(14).font('Helvetica-Bold').text('📋 Historial de Consultas', 50, y);
    y += 25;

    if (appointmentsResult.rows.length === 0) {
        doc.fontSize(11).fillColor(COLORS.gray).text('No hay consultas registradas para esta mascota.', 50, y);
    } else {
        // Encabezados de tabla
        const colPositions = { fecha: 50, tipo: 130, estado: 220, diagnostico: 300, tratamiento: 400 };
        doc.fontSize(10).font('Helvetica-Bold').fillColor(COLORS.white);
        doc.rect(colPositions.fecha - 5, y - 3, doc.page.width - 100, 20).fill(COLORS.primary);
        doc.fillColor(COLORS.white).text('Fecha', colPositions.fecha, y);
        doc.text('Tipo', colPositions.tipo, y);
        doc.text('Estado', colPositions.estado, y);
        doc.text('Diagnóstico', colPositions.diagnostico, y);
        doc.text('Tratamiento', colPositions.tratamiento, y);
        y += 22;

        appointmentsResult.rows.forEach((app, index) => {
            if (y > doc.page.height - 100) {
                doc.addPage();
                y = 50;
            }

            const fecha = new Date(app.appointment_date).toLocaleDateString();
            const estadoColor = app.status === 'completada' ? COLORS.success : COLORS.warning;

            // Fila
            if (index % 2 === 0) {
                doc.rect(colPositions.fecha - 5, y - 3, doc.page.width - 100, 18).fill(COLORS.lightGray);
            }

            doc.fontSize(9).font('Helvetica').fillColor(COLORS.dark);
            doc.text(fecha, colPositions.fecha, y);
            doc.text(app.service_type || 'Consulta', colPositions.tipo, y);
            doc.fillColor(estadoColor).text(app.status || 'Completada', colPositions.estado, y);
            doc.fillColor(COLORS.gray).text(app.diagnosis.substring(0, 30), colPositions.diagnostico, y);
            doc.text(app.treatment.substring(0, 30), colPositions.tratamiento, y);
            doc.fillColor(COLORS.dark);
            y += 18;
        });
    }

    // Footer
    doc.strokeColor(COLORS.border).lineWidth(1).moveTo(50, doc.page.height - 60).lineTo(doc.page.width - 50, doc.page.height - 60).stroke();
    doc.fontSize(9).fillColor(COLORS.gray).text('DogCare - Cuidado Integral para tu Mejor Amigo', 50, doc.page.height - 45, { align: 'center' });
    doc.text(`Generado el ${new Date().toLocaleString()}`, 50, doc.page.height - 30, { align: 'center' });

    doc.end();

    return new Promise((resolve) => {
        doc.on('end', () => {
            const pdfBuffer = Buffer.concat(buffers);
            resolve(pdfBuffer);
        });
    });
};

// ==================== REPORTE MÉDICO EXCEL ====================
export const generateMedicalReportExcel = async (petId, userId, fechaInicio, fechaFin) => {
    const petResult = await pool.query(
        `SELECT p.*, u.name as owner_name 
         FROM dogcare.pets p
         JOIN dogcare.users u ON p.owner_id = u.id
         WHERE p.id = $1 AND p.owner_id = $2`,
        [petId, userId]
    );

    if (petResult.rows.length === 0) {
        throw new Error('Mascota no encontrada');
    }

    const pet = petResult.rows[0];

    const appointmentsResult = await pool.query(
        `SELECT a.appointment_date, a.service_type, a.status,
                COALESCE(a.notes, 'No registrado') as diagnosis,
                'Según indicación veterinaria' as treatment
         FROM dogcare.appointments a
         WHERE a.pet_id = $1 AND a.user_id = $2
         ${fechaInicio ? 'AND a.appointment_date >= $3' : ''}
         ${fechaFin ? 'AND a.appointment_date <= $4' : ''}
         ORDER BY a.appointment_date DESC`,
        fechaInicio && fechaFin ? [petId, userId, fechaInicio, fechaFin] :
            fechaInicio ? [petId, userId, fechaInicio] :
                [petId, userId]
    );

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reporte Médico');

    // Estilos
    const headerStyle = { font: { bold: true, size: 14, color: { argb: 'FFFFFFFF' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEC5B13' } }, alignment: { horizontal: 'center' } };
    const subheaderStyle = { font: { bold: true, size: 12, color: { argb: 'FFEC5B13' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3E8' } } };
    const tableHeaderStyle = { font: { bold: true, color: { argb: 'FFFFFFFF' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEC5B13' } }, alignment: { horizontal: 'center' } };
    const successStyle = { font: { color: { argb: 'FF4CAF50' }, bold: true } };
    const warningStyle = { font: { color: { argb: 'FFFF9800' }, bold: true } };

    // Título
    worksheet.mergeCells('A1:E1');
    worksheet.getCell('A1').value = '🐕 DOGCARE - REPORTE MÉDICO';
    worksheet.getCell('A1').style = { font: { bold: true, size: 16, color: { argb: 'FFEC5B13' } }, alignment: { horizontal: 'center' } };

    worksheet.mergeCells('A2:E2');
    worksheet.getCell('A2').value = `Generado: ${new Date().toLocaleString()}`;
    worksheet.getCell('A2').style = { alignment: { horizontal: 'center' }, font: { italic: true, size: 10 } };

    worksheet.addRow([]);

    // Información de la mascota
    worksheet.addRow(['INFORMACIÓN DE LA MASCOTA']);
    worksheet.getCell(`A${worksheet.rowCount}`).style = subheaderStyle;
    worksheet.mergeCells(`A${worksheet.rowCount}:E${worksheet.rowCount}`);

    worksheet.addRow(['Nombre', pet.name]);
    worksheet.addRow(['Raza', pet.breed || 'No especificada']);
    worksheet.addRow(['Edad', `${pet.age} años`]);
    worksheet.addRow(['Dueño', pet.owner_name]);
    worksheet.addRow([]);

    // Tabla de consultas
    worksheet.addRow(['HISTORIAL DE CONSULTAS']);
    worksheet.getCell(`A${worksheet.rowCount}`).style = subheaderStyle;
    worksheet.mergeCells(`A${worksheet.rowCount}:E${worksheet.rowCount}`);

    const headers = ['Fecha', 'Tipo', 'Estado', 'Diagnóstico', 'Tratamiento'];
    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => { cell.style = tableHeaderStyle; });

    appointmentsResult.rows.forEach(app => {
        const row = worksheet.addRow([
            new Date(app.appointment_date).toLocaleDateString(),
            app.service_type || 'Consulta',
            app.status || 'Completada',
            app.diagnosis,
            app.treatment
        ]);
        if (app.status === 'completada') row.getCell(3).style = successStyle;
        else if (app.status === 'pendiente') row.getCell(3).style = warningStyle;
    });

    // Footer
    worksheet.addRow([]);
    worksheet.addRow(['DogCare - Cuidado Integral para tu Mejor Amigo']);
    worksheet.mergeCells(`A${worksheet.rowCount}:E${worksheet.rowCount}`);
    worksheet.getCell(`A${worksheet.rowCount}`).style = { font: { italic: true, color: { argb: 'FF999999' } }, alignment: { horizontal: 'center' } };

    worksheet.columns.forEach(column => { column.width = 25; });

    return await workbook.xlsx.writeBuffer();
};

// ==================== ESTADÍSTICAS EXCEL ====================
export const generateEstadisticasExcel = async (data, fechaInicio, fechaFin) => {
    const workbook = new ExcelJS.Workbook();

    const titleStyle = {
        font: { bold: true, size: 16, color: { argb: 'FFEC5B13' } },
        alignment: { horizontal: 'center' }
    };

    const headerStyle = {
        font: { bold: true, size: 12, color: { argb: 'FFFFFFFF' } },
        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEC5B13' } },
        alignment: { horizontal: 'center' }
    };

    const subheaderStyle = {
        font: { bold: true, size: 12, color: { argb: 'FFEC5B13' } },
        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3E8' } }
    };

    const sheet = workbook.addWorksheet('Estadísticas Veterinario');

    sheet.mergeCells('A1:E1');
    sheet.getCell('A1').value = '👨‍⚕️ DOGCARE - ESTADÍSTICAS DEL VETERINARIO';
    sheet.getCell('A1').style = titleStyle;

    sheet.mergeCells('A2:E2');
    sheet.getCell('A2').value = `Período: ${fechaInicio || 'Inicio'} — ${fechaFin || 'Actual'} | Generado: ${new Date().toLocaleString()}`;
    sheet.getCell('A2').style = { alignment: { horizontal: 'center' }, font: { italic: true, size: 10 } };

    sheet.addRow([]);

    // Métricas principales
    sheet.addRow(['📊 MÉTRICAS PRINCIPALES']);
    sheet.getCell(`A${sheet.rowCount}`).style = subheaderStyle;
    sheet.mergeCells(`A${sheet.rowCount}:E${sheet.rowCount}`);

    const metricas = [
        ['Pacientes Atendidos', data?.estadisticas?.pacientesAtendidos || 0],
        ['Consultas Realizadas', data?.estadisticas?.consultasRealizadas || 0],
        ['Ingresos Totales', `$${(data?.estadisticas?.ingresos || 0).toLocaleString()}`],
        ['Promedio Diario', data?.estadisticas?.promedioDiario || 0],
        ['Crecimiento', `+${data?.estadisticas?.crecimiento || 0}%`],
        ['Calificación Promedio', data?.estadisticas?.calificacion || 4.9]
    ];

    metricas.forEach(metrica => {
        const row = sheet.addRow(metrica);
        row.getCell(1).font = { bold: true };
    });

    sheet.addRow([]);

    // Razas más comunes
    sheet.addRow(['🐕 RAZAS MÁS COMUNES']);
    sheet.getCell(`A${sheet.rowCount}`).style = subheaderStyle;
    sheet.mergeCells(`A${sheet.rowCount}:E${sheet.rowCount}`);

    const razasHeader = sheet.addRow(['Raza', 'Cantidad', 'Porcentaje']);
    razasHeader.eachCell(cell => { cell.style = headerStyle; });

    if (data?.razasComunes && data.razasComunes.length > 0) {
        const maxRaza = data.razasComunes[0]?.cantidad || 1;
        data.razasComunes.forEach(raza => {
            const porcentaje = Math.round((raza.cantidad / maxRaza) * 100);
            sheet.addRow([raza.raza, raza.cantidad, `${porcentaje}%`]);
        });
    } else {
        sheet.addRow(['No hay datos suficientes', '', '']);
    }

    sheet.addRow([]);

    // Diagnósticos más comunes
    sheet.addRow(['💊 DIAGNÓSTICOS MÁS COMUNES']);
    sheet.getCell(`A${sheet.rowCount}`).style = subheaderStyle;
    sheet.mergeCells(`A${sheet.rowCount}:E${sheet.rowCount}`);

    const diagHeader = sheet.addRow(['Diagnóstico', 'Cantidad', 'Porcentaje']);
    diagHeader.eachCell(cell => { cell.style = headerStyle; });

    if (data?.diagnosticosComunes && data.diagnosticosComunes.length > 0) {
        const maxDiag = data.diagnosticosComunes[0]?.cantidad || 1;
        data.diagnosticosComunes.forEach(diag => {
            const porcentaje = Math.round((diag.cantidad / maxDiag) * 100);
            sheet.addRow([diag.diagnostico, diag.cantidad, `${porcentaje}%`]);
        });
    } else {
        sheet.addRow(['No hay diagnósticos registrados', '', '']);
    }

    sheet.addRow([]);

    // Tendencia mensual
    sheet.addRow(['📈 TENDENCIA MENSUAL']);
    sheet.getCell(`A${sheet.rowCount}`).style = subheaderStyle;
    sheet.mergeCells(`A${sheet.rowCount}:E${sheet.rowCount}`);

    const tendenciaHeader = sheet.addRow(['Mes', 'Cantidad de Consultas']);
    tendenciaHeader.eachCell(cell => { cell.style = headerStyle; });

    if (data?.tendenciaMensual && data.tendenciaMensual.length > 0) {
        data.tendenciaMensual.forEach(mes => {
            sheet.addRow([mes.mes, mes.cantidad]);
        });
    } else {
        sheet.addRow(['No hay datos suficientes', '']);
    }

    // Footer
    sheet.addRow([]);
    sheet.addRow(['DogCare - Cuidado Integral para tu Mejor Amigo']);
    sheet.mergeCells(`A${sheet.rowCount}:E${sheet.rowCount}`);
    sheet.getCell(`A${sheet.rowCount}`).style = {
        font: { italic: true, color: { argb: 'FF999999' } },
        alignment: { horizontal: 'center' }
    };

    sheet.columns.forEach(column => { column.width = 25; });

    return await workbook.xlsx.writeBuffer();
};

// ==================== REPORTE FINANCIERO EXCEL ====================
export const generateFinancialReportExcel = async (fechaInicio, fechaFin, incluirSecciones) => {
    const workbook = new ExcelJS.Workbook();

    const titleStyle = {
        font: { bold: true, size: 16, color: { argb: 'FFEC5B13' } },
        alignment: { horizontal: 'center' }
    };

    const headerStyle = {
        font: { bold: true, size: 12, color: { argb: 'FFFFFFFF' } },
        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEC5B13' } },
        alignment: { horizontal: 'center' }
    };

    // Datos de ejemplo
    const orders = [
        { id: 1, cliente: 'Carlos López', email: 'carlos@test.com', total: 120000, estado: 'completado', fecha: '2026-05-01' },
        { id: 2, cliente: 'Ana Martínez', email: 'ana@test.com', total: 85000, estado: 'completado', fecha: '2026-05-03' },
        { id: 3, cliente: 'Luis Pérez', email: 'luis@test.com', total: 45000, estado: 'pendiente', fecha: '2026-05-05' },
        { id: 4, cliente: 'María García', email: 'maria@test.com', total: 210000, estado: 'completado', fecha: '2026-05-08' },
        { id: 5, cliente: 'Pedro Ramírez', email: 'pedro@test.com', total: 60000, estado: 'completado', fecha: '2026-05-10' }
    ];

    const totalIngresos = orders.reduce((sum, o) => sum + o.total, 0);

    // Hoja principal
    const sheet = workbook.addWorksheet('Reporte Financiero');

    sheet.mergeCells('A1:F1');
    sheet.getCell('A1').value = '💰 DOGCARE - REPORTE DE FINANZAS';
    sheet.getCell('A1').style = titleStyle;

    sheet.mergeCells('A2:F2');
    sheet.getCell('A2').value = `Período: ${fechaInicio || 'Inicio'} — ${fechaFin || 'Actual'} | Generado: ${new Date().toLocaleString()}`;
    sheet.getCell('A2').style = { alignment: { horizontal: 'center' }, font: { italic: true, size: 10 } };

    sheet.addRow([]);

    // Resumen
    sheet.addRow(['📊 RESUMEN FINANCIERO']);
    sheet.getCell(`A${sheet.rowCount}`).style = { font: { bold: true, size: 12, color: { argb: 'FFEC5B13' } } };

    const resumenData = [
        ['Ingresos Totales', `$${totalIngresos.toLocaleString()}`],
        ['Comisiones (10%)', `$${(totalIngresos * 0.1).toLocaleString()}`],
        ['Total Transacciones', orders.length],
        ['Transacciones Completadas', orders.filter(o => o.estado === 'completado').length],
        ['Transacciones Pendientes', orders.filter(o => o.estado === 'pendiente').length]
    ];

    resumenData.forEach(row => {
        const newRow = sheet.addRow(row);
        newRow.getCell(1).font = { bold: true };
    });

    sheet.addRow([]);

    // Tabla de transacciones
    sheet.addRow(['📋 LISTADO DE TRANSACCIONES']);
    sheet.getCell(`A${sheet.rowCount}`).style = { font: { bold: true, size: 12, color: { argb: 'FFEC5B13' } } };

    const tableHeaders = ['ID Orden', 'Cliente', 'Email', 'Total', 'Estado', 'Fecha'];
    const headerRow = sheet.addRow(tableHeaders);
    headerRow.eachCell(cell => { cell.style = headerStyle; });

    orders.forEach(order => {
        const row = sheet.addRow([
            order.id, order.cliente, order.email,
            `$${order.total.toLocaleString()}`,
            order.estado, order.fecha
        ]);
        if (order.estado === 'completado') {
            row.getCell(5).style = { font: { color: { argb: 'FF4CAF50' }, bold: true } };
        } else {
            row.getCell(5).style = { font: { color: { argb: 'FFFF9800' }, bold: true } };
        }
    });

    // Footer
    sheet.addRow([]);
    sheet.addRow(['DogCare - Cuidado Integral para tu Mejor Amigo']);
    sheet.mergeCells(`A${sheet.rowCount}:F${sheet.rowCount}`);
    sheet.getCell(`A${sheet.rowCount}`).style = {
        font: { italic: true, color: { argb: 'FF999999' } },
        alignment: { horizontal: 'center' }
    };

    sheet.columns.forEach(column => { column.width = 20; });

    return await workbook.xlsx.writeBuffer();
};