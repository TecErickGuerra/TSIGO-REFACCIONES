<?php
// includes/header.php
?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?php echo isset($page_title) ? htmlspecialchars($page_title) . ' | T-SIGO Refacciones Mérida' : 'T-SIGO | Refacciones Automotrices & Taller Mecánico en Mérida'; ?></title>
  <meta name="description" content="Catálogo digital de refacciones automotrices y taller mecánico en Mérida, Yucatán. Filtros, clutch, bandas, lubricantes y citas de taller con confirmación por WhatsApp.">
  
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            tsigo: {
              red: '#DC2626',
              darkred: '#991B1B',
              blue: '#1E3A8A',
              darkblue: '#0F172A',
              yellow: '#FBBF24',
              surface: '#F8FAFC',
            }
          }
        }
      }
    }
  </script>

  <!-- Lucide Icons CDN -->
  <script src="https://unpkg.com/lucide@latest"></script>

  <style>
    /* Custom Scrollbars */
    ::-webkit-scrollbar { width: 7px; height: 7px; }
    ::-webkit-scrollbar-track { background: #f1f5f9; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 9999px; }
    ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
  </style>
</head>
<body class="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
