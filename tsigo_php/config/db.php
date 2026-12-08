<?php
/**
 * T-SIGO Refacciones & Taller Mecánico (Mérida)
 * Conexión segura a Base de Datos MySQL mediante PDO
 */

// Iniciar sesión en todas las páginas si no está iniciada
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Parámetros de conexión estándar para XAMPP
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'tsigo_db');
define('DB_PORT', 3306);

// WhatsApp Oficial de T-SIGO Mérida para pedidos
define('TSIGO_WHATSAPP_PHONE', '529999234567');

try {
    $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";port=" . DB_PORT . ";charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
} catch (PDOException $e) {
    // Si la base de datos aún no ha sido importada, mostrar aviso didáctico
    die("
    <div style='font-family: sans-serif; max-width: 600px; margin: 40px auto; padding: 20px; border: 2px solid #ef4444; border-radius: 12px; background: #fef2f2; color: #991b1b;'>
        <h2 style='margin-top: 0;'>⚠️ Error de conexión a la Base de Datos MySQL</h2>
        <p>No se pudo conectar a la base de datos <strong>tsigo_db</strong> en XAMPP.</p>
        <p><strong>Detalle del error:</strong> " . htmlspecialchars($e->getMessage()) . "</p>
        <hr style='border: 0; border-top: 1px solid #fecaca; margin: 15px 0;'>
        <p><strong>Pasos para solucionar:</strong></p>
        <ol style='padding-left: 20px; line-height: 1.6;'>
            <li>Asegúrate de que <strong>Apache</strong> y <strong>MySQL</strong> estén iniciados en el Panel de XAMPP.</li>
            <li>Abre <a href='http://localhost/phpmyadmin' target='_blank' style='color: #dc2626; font-weight: bold;'>http://localhost/phpmyadmin</a>.</li>
            <li>Crea una nueva base de datos llamada <code>tsigo_db</code> o importa directamente el archivo <code>database.sql</code> ubicado en esta carpeta.</li>
        </ol>
    </div>
    ");
}

// Simulador de Rol: inicializar como 'cliente' si no existe sesión
if (!isset($_SESSION['user_role'])) {
    $_SESSION['user_role'] = 'cliente';
    $_SESSION['user_name'] = 'Cliente Mostrador Mérida';
}
