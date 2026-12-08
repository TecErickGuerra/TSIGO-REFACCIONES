<?php
// actions/guardar_pedido.php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/db.php';

$raw_input = file_get_contents('php://input');
$data = json_decode($raw_input, true);

if (!$data || empty($data['items']) || empty($data['cliente_nombre']) || empty($data['cliente_telefono'])) {
    echo json_encode(['success' => false, 'error' => 'Datos incompletos para registrar el pedido.']);
    exit;
}

try {
    $pdo->beginTransaction();

    $folio = 'TS-2026-' . rand(1000, 9999);
    $cliente_nombre = trim($data['cliente_nombre']);
    $cliente_telefono = trim($data['cliente_telefono']);
    $tipo_entrega = in_array($data['tipo_entrega'], ['recoleccion_tienda', 'envio_domicilio']) ? $data['tipo_entrega'] : 'recoleccion_tienda';
    $sucursal_id = !empty($data['sucursal_id']) ? (int)$data['sucursal_id'] : 1;
    $direccion = !empty($data['direccion_entrega']) ? trim($data['direccion_entrega']) : null;
    $cupon_codigo = !empty($data['cupon_codigo']) ? trim($data['cupon_codigo']) : null;
    $descuento = !empty($data['descuento']) ? (float)$data['descuento'] : 0.00;
    $notas = !empty($data['notas']) ? trim($data['notas']) : null;

    // Calcular subtotal verificando precios en base de datos
    $subtotal = 0.00;
    $items_para_mensaje = [];

    $stmt_p = $pdo->prepare("SELECT id, sku, titulo, precio, precio_oferta FROM productos WHERE id = :id AND activo = 1");

    foreach ($data['items'] as $item) {
        $stmt_p->execute([':id' => (int)$item['id']]);
        $prod = $stmt_p->fetch();

        if ($prod) {
            $precio = !empty($prod['precio_oferta']) ? (float)$prod['precio_oferta'] : (float)$prod['precio'];
            $qty = max(1, (int)$item['cantidad']);
            $item_subtotal = $precio * $qty;
            $subtotal += $item_subtotal;

            $items_para_mensaje[] = [
                'prod_id' => $prod['id'],
                'sku' => $prod['sku'],
                'titulo' => $prod['titulo'],
                'precio' => $precio,
                'cantidad' => $qty,
                'subtotal' => $item_subtotal
            ];
        }
    }

    $total = max(0.00, $subtotal - $descuento);

    // 1. Insertar Pedido
    $stmt_order = $pdo->prepare("
        INSERT INTO pedidos 
        (folio, cliente_nombre, cliente_telefono, tipo_entrega, sucursal_recoleccion_id, direccion_entrega, subtotal, descuento, total, cupon_codigo, estado, notas)
        VALUES 
        (:folio, :nom, :tel, :tipo, :suc_id, :dir, :sub, :desc, :tot, :cup, 'recibido', :notas)
    ");

    $stmt_order->execute([
        ':folio'   => $folio,
        ':nom'     => $cliente_nombre,
        ':tel'     => $cliente_telefono,
        ':tipo'    => $tipo_entrega,
        ':suc_id'  => ($tipo_entrega === 'recoleccion_tienda') ? $sucursal_id : null,
        ':dir'     => ($tipo_entrega === 'envio_domicilio') ? $direccion : null,
        ':sub'     => $subtotal,
        ':desc'    => $descuento,
        ':tot'     => $total,
        ':cup'     => $cupon_codigo,
        ':notas'   => $notas,
    ]);

    $pedido_id = $pdo->lastInsertId();

    // 2. Insertar Detalles del Pedido
    $stmt_det = $pdo->prepare("
        INSERT INTO pedido_detalles (pedido_id, producto_id, precio_unitario, cantidad, subtotal)
        VALUES (:ped_id, :prod_id, :precio, :qty, :sub)
    ");

    foreach ($items_para_mensaje as $itm) {
        $stmt_det->execute([
            ':ped_id' => $pedido_id,
            ':prod_id' => $itm['prod_id'],
            ':precio' => $itm['precio'],
            ':qty' => $itm['cantidad'],
            ':sub' => $itm['subtotal']
        ]);
    }

    // Obtener nombre de la sucursal si es recolección
    $nombre_sucursal = 'Mérida Centro (Matriz)';
    if ($tipo_entrega === 'recoleccion_tienda') {
        $stmt_s = $pdo->prepare("SELECT nombre, direccion FROM sucursales WHERE id = :id");
        $stmt_s->execute([':id' => $sucursal_id]);
        $suc_row = $stmt_s->fetch();
        if ($suc_row) {
            $nombre_sucursal = $suc_row['nombre'] . ' (' . $suc_row['direccion'] . ')';
        }
    }

    $pdo->commit();

    // 3. Construir Mensaje para WhatsApp
    $items_text = "";
    foreach ($items_para_mensaje as $i) {
        $items_text .= "• " . $i['cantidad'] . "x " . $i['titulo'] . "\n   (SKU: " . $i['sku'] . ") - $" . number_format($i['subtotal'], 2) . " MXN\n";
    }

    $entrega_text = ($tipo_entrega === 'recoleccion_tienda')
        ? "🏬 *Recolección en Tienda:*\n   " . $nombre_sucursal
        : "🚚 *Envío a Domicilio en Mérida:*\n   " . $direccion;

    $cupon_text = $cupon_codigo ? "🎟️ *Cupón Aplicado:* {$cupon_codigo} (-$" . number_format($descuento, 2) . " MXN)\n" : "";
    $notas_text = $notas ? "📝 *Notas:* {$notas}\n" : "";

    $mensaje = "👋 ¡Hola T-SIGO! Quiero confirmar mi pedido de refacciones:\n\n"
             . "🔖 *Pedido:* #{$folio}\n"
             . "👤 *Cliente:* {$cliente_nombre}\n"
             . "📞 *WhatsApp:* {$cliente_telefono}\n"
             . "🛒 *PRODUCTOS SOLICITADOS:*\n"
             . "------------------------------------\n"
             . "{$items_text}"
             . "------------------------------------\n"
             . "{$cupon_text}"
             . "💰 *Subtotal:* $" . number_format($subtotal, 2) . " MXN\n"
             . "⭐ *TOTAL A PAGAR:* $" . number_format($total, 2) . " MXN\n\n"
             . "{$entrega_text}\n"
             . "{$notas_text}\n"
             . "✅ *Solicito confirmación de disponibilidad para preparar mi entrega.*";

    $whatsapp_url = "https://wa.me/" . TSIGO_WHATSAPP_PHONE . "?text=" . urlencode($mensaje);

    echo json_encode([
        'success' => true,
        'folio' => $folio,
        'pedido_id' => $pedido_id,
        'whatsapp_url' => $whatsapp_url
    ]);

} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
