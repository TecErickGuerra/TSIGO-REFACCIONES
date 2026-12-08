<?php
// actions/agendar_cita.php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/db.php';

$raw_input = file_get_contents('php://input');
$data = json_decode($raw_input, true);

if (!$data || empty($data['cliente_nombre']) || empty($data['cliente_telefono']) || empty($data['vehiculo_placas'])) {
    echo json_encode(['success' => false, 'error' => 'Datos incompletos para agendar la cita.']);
    exit;
}

try {
    $folio = 'CIT-2026-' . rand(100, 999);
    $cliente_nombre = trim($data['cliente_nombre']);
    $cliente_telefono = trim($data['cliente_telefono']);
    $vehiculo_marca = trim($data['vehiculo_marca'] ?? 'No especificada');
    $vehiculo_modelo = trim($data['vehiculo_modelo'] ?? 'No especificado');
    $vehiculo_anio = (int)($data['vehiculo_anio'] ?? date('Y'));
    $vehiculo_placas = strtoupper(trim($data['vehiculo_placas']));
    $servicio_id = (int)($data['servicio_id'] ?? 1);
    $sucursal_id = (int)($data['sucursal_id'] ?? 1);
    $fecha_cita = $data['fecha_cita'] ?? date('Y-m-d');
    $horario = $data['horario'] ?? '09:00 AM';
    $sintomas = trim($data['sintomas_notas'] ?? '');

    $stmt = $pdo->prepare("
        INSERT INTO citas_taller 
        (folio, cliente_nombre, cliente_telefono, vehiculo_marca, vehiculo_modelo, vehiculo_anio, vehiculo_placas, servicio_id, sucursal_id, fecha_cita, horario, sintomas_notas, estado)
        VALUES 
        (:folio, :nom, :tel, :marca, :modelo, :anio, :placas, :srv_id, :suc_id, :fecha, :horario, :notas, 'confirmada')
    ");

    $stmt->execute([
        ':folio'   => $folio,
        ':nom'     => $cliente_nombre,
        ':tel'     => $cliente_telefono,
        ':marca'   => $vehiculo_marca,
        ':modelo'  => $vehiculo_modelo,
        ':anio'    => $vehiculo_anio,
        ':placas'  => $vehiculo_placas,
        ':srv_id'  => $servicio_id,
        ':suc_id'  => $sucursal_id,
        ':fecha'   => $fecha_cita,
        ':horario' => $horario,
        ':notas'   => $sintomas,
    ]);

    // Obtener nombres para mensaje WhatsApp
    $stmt_srv = $pdo->prepare("SELECT titulo FROM servicios_taller WHERE id = :id");
    $stmt_srv->execute([':id' => $servicio_id]);
    $srv_titulo = $stmt_srv->fetchColumn() ?: 'Servicio General';

    $stmt_suc = $pdo->prepare("SELECT nombre, whatsapp FROM sucursales WHERE id = :id");
    $stmt_suc->execute([':id' => $sucursal_id]);
    $suc_info = $stmt_suc->fetch();
    $suc_nombre = $suc_info ? $suc_info['nombre'] : 'Mérida Centro';
    $suc_wa = $suc_info ? $suc_info['whatsapp'] : TSIGO_WHATSAPP_PHONE;

    $msg = "👋 ¡Hola T-SIGO Taller! Acabo de agendar una cita de servicio en línea:\n\n"
         . "🔖 *Folio de Cita:* #{$folio}\n"
         . "👤 *Cliente:* {$cliente_nombre} (Tel: {$cliente_telefono})\n"
         . "🚗 *Vehículo:* {$vehiculo_marca} {$vehiculo_modelo} {$vehiculo_anio} (Placas: {$vehiculo_placas})\n"
         . "🔧 *Servicio:* {$srv_titulo}\n"
         . "📍 *Sucursal:* {$suc_nombre}\n"
         . "📅 *Fecha:* {$fecha_cita} a las {$horario}\n"
         . ($sintomas ? "📝 *Síntomas:* {$sintomas}\n\n" : "\n")
         . "✅ *Solicito confirmación de recepción en bahía para esta fecha.*";

    $whatsapp_url = "https://wa.me/" . $suc_wa . "?text=" . urlencode($msg);

    echo json_encode([
        'success' => true,
        'folio' => $folio,
        'whatsapp_url' => $whatsapp_url
    ]);

} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
