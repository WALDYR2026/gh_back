# Laboratorio Backend CRUD ALUMNO con MySQL y Docker

## 1. Punto crítico: conexión entre backend y MySQL

No se debe colocar una IP fija del contenedor MySQL.

Docker Compose crea una red DNS interna. Dentro de esa red, el backend encuentra a MySQL mediante el nombre del servicio:

```env
DB_HOST=mysql
DB_PORT=3306
```

`mysql` coincide con:

```yaml
services:
  mysql:
```

### Conexión según el lugar desde donde se accede

| Origen | Host | Puerto |
|---|---|---:|
| Backend dentro de Docker | mysql | 3306 |
| MySQL Workbench en Windows | localhost | 3307 |
| PowerShell de Windows | localhost | 3307 |
| Otro contenedor de la red | mysql | 3306 |

No usar en el backend:

```env
DB_HOST=localhost
```

Dentro del contenedor backend, `localhost` significa el propio contenedor backend, no MySQL.

Tampoco conviene usar una IP como `172.18.0.2`, porque puede cambiar al recrear los contenedores.

---

## 2. Arquitectura

```text
Windows
  |
  | http://localhost:3000
  v
backend-alumnos:3000
  |
  | host=mysql, port=3306
  v
mysql-alumnos:3306
  |
  v
mysql_data_alumnos
```

Docker publica MySQL hacia Windows como:

```text
localhost:3307 -> mysql:3306
```

---

## 3. Despliegue

Abrir Docker Desktop y comprobar:

```powershell
docker --version
docker compose version
```

En la carpeta del proyecto:

```powershell
docker compose up -d --build
```

Ver estado:

```powershell
docker compose ps
```

Resultado esperado:

```text
backend-alumnos   Up (healthy)
mysql-alumnos     Up (healthy)
```

---

## 4. Comprobar la conexión MySQL

### Prueba 1: endpoint del backend

Abrir:

```text
http://localhost:3000/health/database
```

Respuesta esperada:

```json
{
  "status": "UP",
  "mysql": {
    "database_name": "instituto",
    "mysql_host": "...",
    "server_time": "..."
  }
}
```

### Prueba 2: logs

```powershell
docker compose logs backend
```

Debe aparecer:

```text
Configuración de conexión MySQL:
host: mysql
port: 3306
database: instituto
user: app_user

MySQL conectado
```

### Prueba 3: resolución DNS interna

```powershell
docker exec backend-alumnos ping -c 4 mysql
```

En imágenes Alpine, el comando normalmente está disponible. El nombre `mysql` debe resolverse a una IP interna.

### Prueba 4: inspeccionar la red

```powershell
docker network inspect alumnos_network
```

Se observarán los dos contenedores conectados. Las IP mostradas son internas y dinámicas; no deben copiarse en el código.

### Prueba 5: entrar a MySQL

```powershell
docker exec -it mysql-alumnos mysql -u app_user -p
```

Contraseña:

```text
app_password_123
```

Luego:

```sql
USE instituto;
SELECT * FROM ALUMNO;
```

---

## 5. Conexión desde MySQL Workbench

Crear una conexión:

```text
Connection Name: MySQL Docker Alumnos
Hostname: localhost
Port: 3307
Username: app_user
Password: app_password_123
Default Schema: instituto
```

El puerto es `3307`, porque Docker lo mapea al puerto interno `3306`.

---

## 6. CRUD

### Listar

```powershell
Invoke-RestMethod http://localhost:3000/api/alumnos
```

### Buscar

```powershell
Invoke-RestMethod http://localhost:3000/api/alumnos/1
```

### Crear

```powershell
$body = @{
  nom_alumno = "Pedro Salazar"
  edad_alumno = 23
  correo_alumno = "pedro.salazar@example.com"
} | ConvertTo-Json

Invoke-RestMethod `
  -Method Post `
  -Uri http://localhost:3000/api/alumnos `
  -ContentType "application/json" `
  -Body $body
```

### Actualizar

```powershell
$body = @{
  nom_alumno = "Pedro Salazar Actualizado"
  edad_alumno = 24
  correo_alumno = "pedro.actualizado@example.com"
} | ConvertTo-Json

Invoke-RestMethod `
  -Method Put `
  -Uri http://localhost:3000/api/alumnos/4 `
  -ContentType "application/json" `
  -Body $body
```

### Eliminar

```powershell
Invoke-RestMethod `
  -Method Delete `
  -Uri http://localhost:3000/api/alumnos/4
```

---

## 7. Problemas frecuentes de conexión

### ECONNREFUSED 127.0.0.1:3306

Causa: el backend usa `localhost`.

Solución:

```env
DB_HOST=mysql
DB_PORT=3306
```

Reconstruir:

```powershell
docker compose down
docker compose up -d --build
```

### ENOTFOUND mysql

Causa: backend y MySQL no están en la misma red o el servicio no se llama `mysql`.

Verificar:

```powershell
docker compose ps
docker network inspect alumnos_network
```

### Access denied for user

Revisar que coincidan:

```yaml
MYSQL_USER: app_user
MYSQL_PASSWORD: app_password_123
```

y:

```yaml
DB_USER: app_user
DB_PASSWORD: app_password_123
```

Si cambió las credenciales después de crear el volumen:

```powershell
docker compose down -v
docker compose up -d --build
```

### Unknown database instituto

El volumen podría haberse creado antes de modificar `init.sql`.

```powershell
docker compose down -v
docker compose up -d --build
```

### MySQL todavía no está listo

El backend incluye reintentos automáticos y `depends_on` con healthcheck. Revisar:

```powershell
docker compose logs mysql
docker compose logs backend
```

---

## 8. ¿Cuándo se usa una IP fija?

Solo en escenarios especiales:

- integración con sistemas heredados;
- reglas de firewall muy específicas;
- laboratorios de redes;
- software que no soporta DNS.

Para un CRUD con Docker Compose, la mejor práctica es usar:

```text
mysql:3306
```

y no una IP fija.

---

## 9. Persistencia

Detener sin borrar datos:

```powershell
docker compose down
```

Eliminar también los datos:

```powershell
docker compose down -v
```

El segundo comando borra el volumen `mysql_data_alumnos`.

---

## 10. Comando final del laboratorio

```powershell
docker compose up -d --build
```

Verificación final:

```powershell
docker compose ps
Invoke-RestMethod http://localhost:3000/health/database
Invoke-RestMethod http://localhost:3000/api/alumnos
```
