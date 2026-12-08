# 🚗 T-SIGO: Versión PHP & MySQL (Guía de Instalación para XAMPP)

Esta carpeta contiene la versión completa de **T-SIGO** desarrollada en **PHP 8 + MySQL relacional** con interfaz moderna en **Tailwind CSS**.

---

## 📋 Requisitos Previos

* **XAMPP** instalado en tu computadora (Windows).
* Módulos **Apache** y **MySQL** activos en el Panel de Control de XAMPP.

---

## 🚀 Pasos para Poner en Marcha en XAMPP

### Paso 1: Ubicar los archivos en `htdocs`
Copia o mueve la carpeta `tsigo_php` a la ruta de publicación de XAMPP:
```text
C:\xampp\htdocs\tsigo_php
```
*(Si ya estás trabajando directamente dentro de `htdocs`, puedes saltar este paso).*

---

### Paso 2: Iniciar Apache y MySQL en XAMPP
1. Abre el **XAMPP Control Panel**.
2. Haz clic en **Start** junto a **Apache** (debe ponerse en verde).
3. Haz clic en **Start** junto a **MySQL** (debe ponerse en verde).

---

### Paso 3: Importar la Base de Datos (`database.sql`)
1. Abre tu navegador web y entra a:  
   👉 **`http://localhost/phpmyadmin`**
2. En la barra superior, haz clic en la pestaña **Importar** (o *Import*).
3. Haz clic en **Seleccionar archivo** (*Choose file*) y busca el archivo:  
   `C:\xampp\htdocs\tsigo_php\database.sql`
4. Desplázate al final de la página y pulsa el botón **Importar** (*Go*).
5. Se creará automáticamente la base de datos **`tsigo_db`** con:
   * 12 tablas relacionales con claves foráneas.
   * Usuarios y contraseñas cifradas para todos los roles RBAC.
   * Catálogo de refacciones (Filtros, Clutch, Bandas, Frenos, Lubricantes).
   * Existencias en tiempo real de las 3 sucursales en Mérida (Centro, Altabrisa y Caucel).
   * Servicios base de taller mecánico y órdenes de trabajo de prueba con fotos de evidencia.

---

### Paso 4: Abrir la Aplicación en el Navegador
Abre tu navegador e ingresa a:  
👉 **`http://localhost/tsigo_php`**

---

## 🧭 Mapa de Navegación y Pruebas

| URL Local | Módulo / Funcionalidad |
| :--- | :--- |
| **`http://localhost/tsigo_php/`** | Catálogo con filtros por categoría y marca, stock por sucursal en Mérida y carrito flotante con cierre en WhatsApp. |
| **`http://localhost/tsigo_php/taller.php`** | Agendamiento de citas en bahía (genera folio y avisa a WhatsApp) + Consulta de expediente digital de vehículos con fotos de refacciones cambiadas y garantía. |
| **`http://localhost/tsigo_php/cuponera.php`** | Cupones activos (`TSIGO10`, `MERIDAFREE`, `AFINACION200`) con botón de copiar código. |
| **`http://localhost/tsigo_php/sucursales.php`** | Directorio de Mérida Centro, Altabrisa y Caucel con enlaces directos a Google Maps y WhatsApp. |
| **`http://localhost/tsigo_php/pedidos.php`** | Rastreador de pedidos con stepper visual (`Recibido` ➔ `En preparación` ➔ `Listo` ➔ `Completado`). |
| **`http://localhost/tsigo_php/panel.php`** | Backoffice operativo interactivo. Usa el selector superior de roles para probar en 1 clic las vistas de: *Cajero POS, Almacén, Repartidor, Jefe de Taller, Mecánico, Supervisor y Admin General*. |

---

## 🔑 Credenciales de Acceso Demo (si las requieres)

Todos los usuarios tienen la contraseña: **`123456`**

* **Admin General:** `admin@tsigo.mx`
* **Jefe de Taller:** `taller@tsigo.mx`
* **Mecánico:** `mecanico1@tsigo.mx`
* **Cajero:** `cajero@tsigo.mx`
* **Almacenista:** `almacen@tsigo.mx`
* **Repartidor:** `repartidor@tsigo.mx`
* **Supervisor:** `supervisor@tsigo.mx`
* **Cliente:** `cliente@tsigo.mx`

*(Nota: En la barra superior de la aplicación tienes un simulador de roles donde puedes alternar entre ellos sin necesidad de cerrar sesión).*
